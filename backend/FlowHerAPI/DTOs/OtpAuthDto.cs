namespace LikkiAPI.DTOs;

/// <summary>
/// Request to send OTP to phone number
/// </summary>
public class SendOtpRequest
{
    public string PhoneNumber { get; set; } = string.Empty;
}

/// <summary>
/// Response after OTP is sent
/// </summary>
public class SendOtpResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }

}

/// <summary>
/// Request to verify OTP
/// </summary>
public class VerifyOtpRequest
{
    public string PhoneNumber { get; set; } = string.Empty;
    public string Otp { get; set; } = string.Empty;
}

/// <summary>
/// Response after OTP verification
/// </summary>
public class VerifyOtpResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool IsNewUser { get; set; }
    public string? Token { get; set; }  // JWT token for returning users
}

/// <summary>
/// Create user account with OTP verification
/// </summary>
public class CreateAccountRequest
{
    public string PhoneNumber { get; set; } = string.Empty;
    public string Otp { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
}

/// <summary>
/// Response after account creation
/// </summary>
public class CreateAccountResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? Token { get; set; }
    public int? UserId { get; set; }
    public string? Username { get; set; }
}

/// <summary>
/// User profile information
/// </summary>
public class UserProfileDto
{
    public int Id { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// Update user profile
/// </summary>
public class UpdateProfileRequest
{
    public string? FullName { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? ZipCode { get; set; }
}
