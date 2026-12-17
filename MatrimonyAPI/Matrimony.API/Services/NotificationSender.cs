using System.Net;
using System.Net.Mail;
using Matrimony.API.Options;
using Microsoft.Extensions.Options;

namespace Matrimony.API.Services;

public interface INotificationSender
{
    Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, CancellationToken ct = default);
    Task<bool> SendSmsAsync(string mobileNumber, string message, CancellationToken ct = default);
}

public sealed class NotificationSender(
    IOptions<NotificationOptions> options,
    IHttpClientFactory httpClientFactory,
    ILogger<NotificationSender> logger) : INotificationSender
{
    public async Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, CancellationToken ct = default)
    {
        var smtp = options.Value.Smtp;
        if (string.IsNullOrWhiteSpace(smtp.Host))
        {
            logger.LogInformation("SMTP not configured; skipping real delivery to {Email} (Subject: {Subject})", toEmail, subject);
            return false;
        }

        try
        {
            using var message = new MailMessage
            {
                From = new MailAddress(smtp.FromEmail, smtp.FromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            message.To.Add(toEmail);

            using var client = new SmtpClient(smtp.Host, smtp.Port)
            {
                EnableSsl = smtp.EnableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network
            };

            if (!string.IsNullOrWhiteSpace(smtp.Username))
            {
                client.Credentials = new NetworkCredential(smtp.Username, smtp.Password);
            }

            await client.SendMailAsync(message, ct);
            return true;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "SMTP send failed for {Email}", toEmail);
            return false;
        }
    }

    public async Task<bool> SendSmsAsync(string mobileNumber, string message, CancellationToken ct = default)
    {
        var sms = options.Value.Sms;
        if (string.IsNullOrWhiteSpace(sms.EndpointUrl))
        {
            logger.LogInformation("SMS gateway not configured; skipping real delivery to {Mobile}", mobileNumber);
            return false;
        }

        try
        {
            var client = httpClientFactory.CreateClient("SmsGateway");
            using var content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["user"] = sms.ApiUser,
                ["password"] = sms.ApiPassword,
                ["sender"] = sms.SenderId,
                ["template_id"] = sms.TemplateId,
                ["message"] = message,
                ["mobile"] = mobileNumber,
                ["type"] = "3"
            });

            using var response = await client.PostAsync(sms.EndpointUrl, content, ct);
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "SMS send failed for {Mobile}", mobileNumber);
            return false;
        }
    }
}
