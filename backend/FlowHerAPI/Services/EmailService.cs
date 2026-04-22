using System.Net;
using System.Net.Mail;

namespace LikkiAPI.Services;

public interface IEmailService
{
    Task<(bool success, string message)> SendEmailAsync(string to, string subject, string htmlBody);
    Task<(bool success, string message)> SendInvoiceEmailAsync(string to, string customerName, string invoiceNumber, string invoiceHtml, decimal amount);
}

/// <summary>
/// Email service using SMTP (Gmail or other providers)
/// Configure in appsettings.json under "Email" section
/// </summary>
public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<(bool success, string message)> SendEmailAsync(string to, string subject, string htmlBody)
    {
        try
        {
            var smtpHost = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";
            var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
            var smtpUser = _configuration["Email:SmtpUser"];
            var smtpPassword = _configuration["Email:SmtpPassword"];
            var fromEmail = _configuration["Email:FromEmail"] ?? "noreply@likki.app";
            var fromName = _configuration["Email:FromName"] ?? "Likki";

            if (string.IsNullOrEmpty(smtpUser) || string.IsNullOrEmpty(smtpPassword))
            {
                _logger.LogWarning("Email credentials not configured. Email not sent.");
                return (false, "Email service not configured");
            }

            using var client = new SmtpClient(smtpHost, smtpPort)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpUser, smtpPassword)
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            mailMessage.To.Add(to);

            await client.SendMailAsync(mailMessage);
            _logger.LogInformation("Email sent successfully to {Email}", to);
            return (true, "Email sent successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", to);
            return (false, $"Failed to send email: {ex.Message}");
        }
    }

    public async Task<(bool success, string message)> SendInvoiceEmailAsync(
        string to,
        string customerName,
        string invoiceNumber,
        string invoiceHtml,
        decimal amount)
    {
        var subject = $"Your Likki Invoice - {invoiceNumber}";

        var emailBody = $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
</head>
<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
    <div style='background: linear-gradient(135deg, #2d5016 0%, #3d6b1e 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
        <h1 style='color: white; margin: 0; font-size: 28px;'>Likki</h1>
        <p style='color: #c5e1a5; margin: 10px 0 0 0; font-size: 14px;'>Everlasting Botanical Beauty</p>
    </div>

    <div style='background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;'>
        <h2 style='color: #2d5016; margin-top: 0;'>Thank You for Your Order!</h2>

        <p>Dear {customerName},</p>

        <p>Your payment has been successfully processed. Please find your invoice details below:</p>

        <div style='background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb;'>
            <table style='width: 100%;'>
                <tr>
                    <td style='padding: 8px 0; color: #666;'>Invoice Number:</td>
                    <td style='padding: 8px 0; font-weight: bold; text-align: right;'>{invoiceNumber}</td>
                </tr>
                <tr>
                    <td style='padding: 8px 0; color: #666;'>Amount Paid:</td>
                    <td style='padding: 8px 0; font-weight: bold; text-align: right; color: #2d5016; font-size: 18px;'>₹{amount:N2}</td>
                </tr>
            </table>
        </div>

        <div style='background: #fffbeb; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;'>
            <p style='margin: 0; font-size: 14px;'>
                <strong>🌱 Did you know?</strong> Your Likki flowers contain real plantable seeds!
                After enjoying your everlasting blooms, you can plant the seeds to grow real flowers.
                Check the care instructions included with your order.
            </p>
        </div>

        <h3 style='color: #2d5016; margin-top: 30px;'>Return Policy</h3>
        <p style='font-size: 14px; color: #666;'>
            We offer a <strong>3-day return policy</strong> from the date of delivery. If you're not satisfied with your purchase,
            please contact us within 3 days. Refunds will be processed after quality inspection of the returned items.
        </p>

        <p style='margin-top: 30px;'>
            You can view and download your complete invoice by clicking the button below:
        </p>

        <div style='text-align: center; margin: 30px 0;'>
            <a href='https://likki.app/orders' style='display: inline-block; background: #2d5016; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;'>
                View My Orders
            </a>
        </div>
    </div>

    <div style='background: #2d5016; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;'>
        <p style='color: #c5e1a5; margin: 0 0 10px 0; font-size: 14px;'>
            Questions? Contact us at contact@likki.app
        </p>
        <p style='color: #7cb342; margin: 0; font-size: 12px;'>
            © 2025 Likki App
        </p>
    </div>
</body>
</html>";

        return await SendEmailAsync(to, subject, emailBody);
    }
}

/// <summary>
/// Mock Email Service for Development/Testing
/// </summary>
public class MockEmailService : IEmailService
{
    private readonly ILogger<MockEmailService> _logger;

    public MockEmailService(ILogger<MockEmailService> logger)
    {
        _logger = logger;
    }

    public async Task<(bool success, string message)> SendEmailAsync(string to, string subject, string htmlBody)
    {
        await Task.Delay(100);
        _logger.LogInformation($"""
            ╔════════════════════════════════════════════╗
            ║         MOCK EMAIL - DEVELOPMENT           ║
            ╠════════════════════════════════════════════╣
            ║ To: {to,-36} ║
            ║ Subject: {subject,-31} ║
            ╚════════════════════════════════════════════╝
            """);
        return (true, "Mock email logged");
    }

    public async Task<(bool success, string message)> SendInvoiceEmailAsync(
        string to, string customerName, string invoiceNumber, string invoiceHtml, decimal amount)
    {
        await Task.Delay(100);
        _logger.LogInformation($"""
            ╔════════════════════════════════════════════╗
            ║       MOCK INVOICE EMAIL - DEV             ║
            ╠════════════════════════════════════════════╣
            ║ To: {to,-36} ║
            ║ Customer: {customerName,-30} ║
            ║ Invoice: {invoiceNumber,-31} ║
            ║ Amount: ₹{amount,-30:N2} ║
            ╚════════════════════════════════════════════╝
            """);
        return (true, "Mock invoice email logged");
    }
}
