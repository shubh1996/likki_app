namespace LikkiAPI.Services;

/// <summary>
/// Interface for SMS sending service
/// Implementations: Twilio, AWS SNS, etc.
/// </summary>
public interface ISmsService
{
    /// <summary>
    /// Send OTP code via SMS
    /// </summary>
    Task<(bool success, string message)> SendOtpAsync(string phoneNumber, string otp);

    /// <summary>
    /// Send generic SMS message
    /// </summary>
    Task<(bool success, string message)> SendSmsAsync(string phoneNumber, string message);
}
