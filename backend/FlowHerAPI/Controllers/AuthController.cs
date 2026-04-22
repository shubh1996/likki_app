using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;
using LikkiAPI.DTOs;
using LikkiAPI.Services;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IJwtService _jwtService;
    private readonly IOtpService _otpService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        ApplicationDbContext context, 
        IJwtService jwtService,
        IOtpService otpService,
        ILogger<AuthController> logger)
    {
        _context = context;
        _jwtService = jwtService;
        _otpService = otpService;
        _logger = logger;
    }

    /// <summary>
    /// Admin login with username and password (Phase 1)
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new { message = "Invalid credentials" });
        }

        var token = _jwtService.GenerateToken(user);

        return Ok(new LoginResponse
        {
            Token = token,
            Username = user.Username,
            Role = user.Role
        });
    }

    /// <summary>
    /// Phase 3: Send OTP to phone number
    /// User provides phone number and receives OTP via SMS
    /// </summary>
    [HttpPost("send-otp")]
    public async Task<ActionResult<SendOtpResponse>> SendOtp([FromBody] SendOtpRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.PhoneNumber))
                return BadRequest(new { message = "Phone number is required" });

            // Validate phone format (basic validation - adjust regex as needed)
            if (!System.Text.RegularExpressions.Regex.IsMatch(request.PhoneNumber, @"^\+?[1-9]\d{1,14}$"))
                return BadRequest(new { message = "Invalid phone number format" });

            var otp = await _otpService.GenerateAndSendOtpAsync(request.PhoneNumber);

            _logger.LogInformation($"OTP sent to {request.PhoneNumber}");

            return Ok(new SendOtpResponse
            {
                Success = true,
                Message = "OTP sent successfully. Check your phone for the code.",
                PhoneNumber = request.PhoneNumber
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending OTP");
            return StatusCode(500, new { message = "Error sending OTP", error = ex.Message });
        }
    }

    /// <summary>
    /// Phase 3: Verify OTP
    /// Returns JWT token if user exists, or indicates new user signup needed
    /// </summary>
    [HttpPost("verify-otp")]
    public async Task<ActionResult<VerifyOtpResponse>> VerifyOtp([FromBody] VerifyOtpRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.PhoneNumber) || string.IsNullOrWhiteSpace(request.Otp))
                return BadRequest(new { message = "Phone number and OTP are required" });

            // Verify OTP
            bool isValid = await _otpService.VerifyOtpAsync(request.PhoneNumber, request.Otp);
            if (!isValid)
                return Unauthorized(new { message = "Invalid or expired OTP" });

            // Check if user exists
            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == request.PhoneNumber && u.PasswordHash != string.Empty);

            if (existingUser != null)
            {
                // Existing user - generate token and clear OTP
                await _otpService.MarkOtpVerifiedAsync(request.PhoneNumber);
                await _otpService.ClearOtpAsync(request.PhoneNumber);

                var token = _jwtService.GenerateToken(existingUser);

                _logger.LogInformation($"Existing user {request.PhoneNumber} logged in via OTP");

                return Ok(new VerifyOtpResponse
                {
                    Success = true,
                    Message = "Login successful",
                    IsNewUser = false,
                    Token = token
                });
            }

            // New user - mark OTP as verified, user will complete signup
            await _otpService.MarkOtpVerifiedAsync(request.PhoneNumber);

            _logger.LogInformation($"New user {request.PhoneNumber} verified OTP, waiting for account creation");

            return Ok(new VerifyOtpResponse
            {
                Success = true,
                Message = "OTP verified. Please complete account creation.",
                IsNewUser = true,
                Token = null
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error verifying OTP");
            return StatusCode(500, new { message = "Error verifying OTP", error = ex.Message });
        }
    }

    /// <summary>
    /// Phase 3: Create user account after OTP verification
    /// Captures user profile information during signup
    /// </summary>
    [HttpPost("create-account")]
    public async Task<ActionResult<CreateAccountResponse>> CreateAccount([FromBody] CreateAccountRequest request)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.PhoneNumber) || 
                string.IsNullOrWhiteSpace(request.Otp) ||
                string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest(new { message = "Phone, OTP, and full name are required" });

            // Verify OTP one more time for security
            bool isValid = await _otpService.VerifyOtpAsync(request.PhoneNumber, request.Otp);
            if (!isValid)
                return Unauthorized(new { message = "Invalid or expired OTP" });

            // Check if user already exists
            var existingUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == request.PhoneNumber);

            if (existingUser == null)
            {
                _logger.LogError($"User not found during account creation for {request.PhoneNumber}");
                return BadRequest(new { message = "Please verify OTP first" });
            }

            // Prevent duplicate account creation
            if (!string.IsNullOrEmpty(existingUser.PasswordHash))
                return BadRequest(new { message = "Account already exists for this phone number" });

            // Update user profile
            existingUser.FullName = request.FullName;
            existingUser.Email = request.Email;
            existingUser.Address = request.Address;
            existingUser.City = request.City;
            existingUser.State = request.State;
            existingUser.ZipCode = request.ZipCode;
            existingUser.Username = request.PhoneNumber;  // Use phone as username
            existingUser.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.PhoneNumber);  // Temporary, will use OTP for login
            existingUser.Role = "User";
            existingUser.OtpVerified = true;
            existingUser.UpdatedAt = DateTime.UtcNow;

            _context.Users.Update(existingUser);
            await _context.SaveChangesAsync();

            // Clear OTP after successful account creation
            await _otpService.ClearOtpAsync(request.PhoneNumber);

            // Generate token for immediate login
            var token = _jwtService.GenerateToken(existingUser);

            _logger.LogInformation($"Account created successfully for {request.PhoneNumber}");

            return Ok(new CreateAccountResponse
            {
                Success = true,
                Message = "Account created successfully",
                Token = token,
                UserId = existingUser.Id,
                Username = existingUser.Username
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating account");
            return StatusCode(500, new { message = "Error creating account", error = ex.Message });
        }
    }

    /// <summary>
    /// Get current user's profile (requires authentication)
    /// </summary>
    [HttpGet("profile")]
    [Authorize]
    public async Task<ActionResult<UserProfileDto>> GetProfile()
    {
        try
        {
            // Extract username/phone from JWT token claims (stored as "Name" claim)
            var phoneFromToken = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? 
                                 User.FindFirst("phone")?.Value;

            if (string.IsNullOrEmpty(phoneFromToken))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == phoneFromToken || u.Username == phoneFromToken);

            if (user == null)
                return NotFound(new { message = "User not found" });

            return Ok(new UserProfileDto
            {
                Id = user.Id,
                Phone = user.Phone ?? string.Empty,
                FullName = user.FullName,
                Email = user.Email,
                Address = user.Address,
                City = user.City,
                State = user.State,
                ZipCode = user.ZipCode,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching profile");
            return StatusCode(500, new { message = "Error fetching profile", error = ex.Message });
        }
    }

    /// <summary>
    /// Update user profile (requires authentication)
    /// </summary>
    [HttpPut("profile")]
    [Authorize]
    public async Task<ActionResult<UserProfileDto>> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        try
        {
            // Extract username/phone from JWT token claims (stored as "Name" claim)
            var phoneFromToken = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? 
                                 User.FindFirst("phone")?.Value;

            if (string.IsNullOrEmpty(phoneFromToken))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == phoneFromToken || u.Username == phoneFromToken);

            if (user == null)
                return NotFound(new { message = "User not found" });

            // Update profile fields
            if (!string.IsNullOrWhiteSpace(request.FullName))
                user.FullName = request.FullName;
            if (!string.IsNullOrWhiteSpace(request.Email))
                user.Email = request.Email;
            if (!string.IsNullOrWhiteSpace(request.Address))
                user.Address = request.Address;
            if (!string.IsNullOrWhiteSpace(request.City))
                user.City = request.City;
            if (!string.IsNullOrWhiteSpace(request.State))
                user.State = request.State;
            if (!string.IsNullOrWhiteSpace(request.ZipCode))
                user.ZipCode = request.ZipCode;

            user.UpdatedAt = DateTime.UtcNow;
            _context.Users.Update(user);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"Profile updated for {user.Phone}");

            return Ok(new UserProfileDto
            {
                Id = user.Id,
                Phone = user.Phone ?? string.Empty,
                FullName = user.FullName,
                Email = user.Email,
                Address = user.Address,
                City = user.City,
                State = user.State,
                ZipCode = user.ZipCode,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating profile");
            return StatusCode(500, new { message = "Error updating profile", error = ex.Message });
        }
    }
}
