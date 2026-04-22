using LikkiAPI.Data;
using LikkiAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LikkiAPI.Services;

/// <summary>
/// Service for managing OTP-based authentication
/// Stores OTPs in database for verification
/// Sends OTP via SMS using Twilio integration
/// </summary>
public class OtpService : IOtpService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OtpService> _logger;
    private readonly ISmsService _smsService;
    
    // Configuration
    private const int OtpLength = 6;
    private const int OtpValidityMinutes = 10;  // OTP valid for 10 minutes
    
    public OtpService(ApplicationDbContext context, ILogger<OtpService> logger, ISmsService smsService)
    {
        _context = context;
        _logger = logger;
        _smsService = smsService;
    }
    
    /// <summary>
    /// Generate OTP and send via SMS
    /// </summary>
    public async Task<string> GenerateAndSendOtpAsync(string phoneNumber)
    {
        if (string.IsNullOrWhiteSpace(phoneNumber))
            throw new ArgumentException("Phone number cannot be empty");
        
        // Generate random 6-digit OTP
        string otp = GenerateRandomOtp();
        DateTime expiryTime = DateTime.UtcNow.AddMinutes(OtpValidityMinutes);
        
        _logger.LogInformation($"Generated OTP for {phoneNumber}: {otp} (expires at {expiryTime:O})");
        
        // Store OTP in database for verification
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Phone == phoneNumber);
        if (user != null)
        {
            user.OtpCode = otp;
            user.OtpExpiry = expiryTime;
            user.OtpVerified = false;
            _context.Users.Update(user);
        }
        else
        {
            // Create temporary user record for new signup
            var newUser = new User
            {
                Phone = phoneNumber,
                Username = phoneNumber,  // Temporary, will be updated during account creation
                OtpCode = otp,
                OtpExpiry = expiryTime,
                OtpVerified = false,
                PasswordHash = string.Empty,  // Will be set during account creation
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.Users.Add(newUser);
        }
        
        await _context.SaveChangesAsync();
        
        _logger.LogInformation($"OTP {otp} stored for phone {phoneNumber}");
        
        // ✨ SEND SMS VIA TWILIO
        var (success, message) = await _smsService.SendOtpAsync(phoneNumber, otp);
        if (success)
        {
            _logger.LogInformation($"✓ SMS sent successfully to {phoneNumber}");
        }
        else
        {
            _logger.LogError($"✗ Failed to send SMS to {phoneNumber}: {message}");
            throw new Exception($"Failed to send OTP via SMS: {message}");
        }

        return otp;
    }
    
    /// <summary>
    /// Verify OTP against stored value
    /// </summary>
    public async Task<bool> VerifyOtpAsync(string phoneNumber, string otpCode)
    {
        if (string.IsNullOrWhiteSpace(phoneNumber) || string.IsNullOrWhiteSpace(otpCode))
            return false;
        
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Phone == phoneNumber);
        if (user == null)
        {
            _logger.LogWarning($"User not found for phone {phoneNumber}");
            return false;
        }
        
        // Check if OTP matches
        if (user.OtpCode != otpCode)
        {
            _logger.LogWarning($"OTP mismatch for phone {phoneNumber}");
            return false;
        }
        
        // Check if OTP expired
        if (user.OtpExpiry == null || DateTime.UtcNow > user.OtpExpiry)
        {
            _logger.LogWarning($"OTP expired for phone {phoneNumber}");
            return false;
        }
        
        _logger.LogInformation($"OTP verified successfully for phone {phoneNumber}");
        return true;
    }
    
    /// <summary>
    /// Mark OTP as verified after successful authentication
    /// </summary>
    public async Task<bool> MarkOtpVerifiedAsync(string phoneNumber)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Phone == phoneNumber);
        if (user == null)
            return false;
        
        user.OtpVerified = true;
        user.UpdatedAt = DateTime.UtcNow;
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
        
        _logger.LogInformation($"OTP marked as verified for phone {phoneNumber}");
        return true;
    }
    
    /// <summary>
    /// Clear OTP after verification (security best practice)
    /// </summary>
    public async Task<bool> ClearOtpAsync(string phoneNumber)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Phone == phoneNumber);
        if (user == null)
            return false;
        
        user.OtpCode = null;
        user.OtpExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
        
        _logger.LogInformation($"OTP cleared for phone {phoneNumber}");
        return true;
    }
    
    /// <summary>
    /// Generate random 6-digit OTP
    /// </summary>
    private string GenerateRandomOtp()
    {
        var random = new Random();
        return random.Next(100000, 999999).ToString();
    }
    
    // TODO: Implement in production with real SMS provider
    // private async Task SendOtpViaSms(string phoneNumber, string otp)
    // {
    //     // Using Twilio example:
    //     // var twilioClient = new TwilioRestClient(accountSid, authToken);
    //     // await twilioClient.Api.V2010.Accounts[accountSid]
    //     //     .Messages.CreateAsync(
    //     //         body: $"Your Likki OTP is: {otp}",
    //     //         from: new Twilio.Types.PhoneNumber("+1234567890"),  // Your Twilio number
    //     //         to: new Twilio.Types.PhoneNumber(phoneNumber)
    //     //     );
    // }
}
