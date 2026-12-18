namespace Matrimony.API.Options;

public sealed class NotificationOptions
{
    public const string SectionName = "Notifications";

    public string FrontendBaseUrl { get; set; } = "http://localhost:4200";
    public SmtpOptions Smtp { get; set; } = new();
    public SmsOptions Sms { get; set; } = new();
}

public sealed class SmtpOptions
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FromEmail { get; set; } = "support@jeelakarrabellam.com";
    public string FromName { get; set; } = "Jeelakarrabellam Matrimony";
    public string OverrideToEmail { get; set; } = string.Empty;
}

public sealed class SmsOptions
{
    public string EndpointUrl { get; set; } = string.Empty;
    public string ApiUser { get; set; } = string.Empty;
    public string ApiPassword { get; set; } = string.Empty;
    public string SenderId { get; set; } = "jeelak";
    public string TemplateId { get; set; } = string.Empty;
}
