using System.Text.Json;
using FluentValidation;
using Nexora.Application.Settings.Models;

namespace Nexora.Application.Settings.Validators;

public class UpdateSiteSettingsDtoValidator : AbstractValidator<UpdateSiteSettingsDto>
{
    public UpdateSiteSettingsDtoValidator()
    {
        RuleFor(x => x.VersionToken)
            .NotEmpty().WithMessage("VersionToken is required.");

        RuleFor(x => x.CompanyName)
            .MaximumLength(200);

        RuleFor(x => x.SupportEmail)
            .EmailAddress().WithMessage("A valid support email is required.")
            .When(x => !string.IsNullOrWhiteSpace(x.SupportEmail));

        RuleFor(x => x.WebhookUrl)
            .Must(BeValidHttpOrHttpsUri).WithMessage("WebhookUrl must be a valid http or https URL.")
            .When(x => !string.IsNullOrWhiteSpace(x.WebhookUrl));

        RuleFor(x => x.BookingUrl)
            .Must(BeValidHttpOrHttpsUri).WithMessage("BookingUrl must be a valid http or https URL.")
            .When(x => !string.IsNullOrWhiteSpace(x.BookingUrl));

        RuleFor(x => x.SectionVisibilityJson)
            .Must(BeValidJsonObject).WithMessage("SectionVisibilityJson must be a valid JSON object.")
            .When(x => !string.IsNullOrWhiteSpace(x.SectionVisibilityJson));

        RuleFor(x => x.ThemeTokensJson)
            .Must(BeValidJsonObject).WithMessage("ThemeTokensJson must be a valid JSON object.")
            .When(x => !string.IsNullOrWhiteSpace(x.ThemeTokensJson));
    }

    private static bool BeValidHttpOrHttpsUri(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return false;
        return Uri.TryCreate(url.Trim(), UriKind.Absolute, out var uri) &&
               (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
    }

    private static bool BeValidJsonObject(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return false;
        try
        {
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.ValueKind == JsonValueKind.Object;
        }
        catch (JsonException)
        {
            return false;
        }
    }
}

public class TestSmtpConnectionDtoValidator : AbstractValidator<TestSmtpConnectionDto>
{
    public TestSmtpConnectionDtoValidator()
    {
        RuleFor(x => x.Host)
            .NotEmpty().WithMessage("SMTP host is required.");

        RuleFor(x => x.Port)
            .InclusiveBetween(1, 65535).WithMessage("SMTP port must be between 1 and 65535.");

        RuleFor(x => x.FromEmail)
            .NotEmpty().WithMessage("FromEmail is required.")
            .EmailAddress().WithMessage("A valid FromEmail is required.");

        RuleFor(x => x.RecipientEmail)
            .NotEmpty().WithMessage("RecipientEmail is required.")
            .EmailAddress().WithMessage("A valid RecipientEmail is required.");
    }
}

public class CreateApiKeyRequestDtoValidator : AbstractValidator<CreateApiKeyRequestDto>
{
    public CreateApiKeyRequestDtoValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("API Key name is required.")
            .MaximumLength(120);
    }
}

public class VerifyDomainRequestDtoValidator : AbstractValidator<VerifyDomainRequestDto>
{
    public VerifyDomainRequestDtoValidator()
    {
        RuleFor(x => x.Domain)
            .NotEmpty().WithMessage("Domain hostname is required.")
            .MaximumLength(253);
    }
}
