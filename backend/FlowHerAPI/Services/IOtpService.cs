namespace LikkiAPI.Services;

/// <summary>
/// Interface for OTP (One-Time Password) generation and verification
/// </summary>
public interface IOtpService
{
    /// <summary>
    /// Generate and send OTP to phone number
    /// </summary>
    /// <param name="phoneNumber">Phone number in format +919876543210</param>
    /// <returns>OTP code (for testing only, won't be returned in production)</returns>
    Task<string> GenerateAndSendOtpAsync(string phoneNumber);
    
    /// <summary>
    /// Verify OTP for a phone number
    /// </summary>
    /// <param name="phoneNumber">Phone number to verify</param>
    /// <param name="otpCode">OTP code provided by user</param>
    /// <returns>True if OTP is valid and not expired</returns>
    Task<bool> VerifyOtpAsync(string phoneNumber, string otpCode);
    
    /// <summary>
    /// Mark OTP as verified after successful login/signup
    /// </summary>
    Task<bool> MarkOtpVerifiedAsync(string phoneNumber);
    
    /// <summary>
    /// Clear OTP for a phone number (after verification)
    /// </summary>
    Task<bool> ClearOtpAsync(string phoneNumber);
}
