namespace LikkiAPI.Services;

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
        await Task.Delay(100);

        _logger.LogInformation("SMS [MOCK] To: {Phone} | Message: {Message}", phoneNumber, message);

        return (true, "Mock SMS logged to console");
    }
}
