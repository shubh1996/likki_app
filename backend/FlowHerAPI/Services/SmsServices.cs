using Twilio;
using Twilio.Rest.Api.V2010.Account;
using Twilio.Types;

namespace LikkiAPI.Services;

/// <summary>
/// Twilio SMS Service Implementation
/// Sends real SMS messages via Twilio
/// </summary>
public class TwilioSmsService : ISmsService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<TwilioSmsService> _logger;

    public TwilioSmsService(IConfiguration configuration, ILogger<TwilioSmsService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>
    /// Send OTP code via SMS
    /// </summary>
    public async Task<(bool success, string message)> SendOtpAsync(string phoneNumber, string otp)
    {
        var message = $"Your Likki OTP is: {otp}. Valid for 10 minutes. Do not share this code.";
        return await SendSmsAsync(phoneNumber, message);
    }

    /// <summary>
    /// Send generic SMS message
    /// </summary>
    public async Task<(bool success, string message)> SendSmsAsync(string phoneNumber, string message)
    {
        try
        {
            var accountSid = _configuration["Twilio:AccountSid"];
            var authToken = _configuration["Twilio:AuthToken"];
            var twilioPhoneNumber = _configuration["Twilio:PhoneNumber"];

            // Validate configuration
            if (string.IsNullOrEmpty(accountSid) || string.IsNullOrEmpty(authToken) || string.IsNullOrEmpty(twilioPhoneNumber))
            {
                _logger.LogError("Twilio credentials not configured in appsettings");
                return (false, "SMS service not configured. Please add Twilio credentials.");
            }

            // Initialize Twilio client
            TwilioClient.Init(accountSid, authToken);

            // Send SMS via Twilio
            var messageResource = await MessageResource.CreateAsync(
                body: message,
                from: new PhoneNumber(twilioPhoneNumber),
                to: new PhoneNumber(phoneNumber)
            );

            _logger.LogInformation($"✓ SMS sent successfully. Message SID: {messageResource.Sid}");
            return (true, "SMS sent successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError($"✗ Failed to send SMS: {ex.Message}");
            return (false, $"Failed to send SMS: {ex.Message}");
        }
    }
}

/// <summary>
/// Mock SMS Service for Development/Testing
/// Logs SMS to console instead of sending real messages
/// </summary>
public class MockSmsService : ISmsService
{
    private readonly ILogger<MockSmsService> _logger;

    public MockSmsService(ILogger<MockSmsService> logger)
    {
        _logger = logger;
    }

    public async Task<(bool success, string message)> SendOtpAsync(string phoneNumber, string otp)
    {
        var message = $"Your Likki OTP is: {otp}. Valid for 10 minutes. Do not share this code.";
        return await SendSmsAsync(phoneNumber, message);
    }

    public async Task<(bool success, string message)> SendSmsAsync(string phoneNumber, string message)
    {
        await Task.Delay(100); // Simulate network delay

        _logger.LogInformation($"""
            ╔════════════════════════════════════════╗
            ║         MOCK SMS - DEVELOPMENT         ║
            ╠════════════════════════════════════════╣
            ║ To: {phoneNumber,-32} ║
            ║ Message: {message,-23} ║
            ╚════════════════════════════════════════╝
            """);

        return (true, "Mock SMS logged to console");
    }
}
