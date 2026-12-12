using FluentValidation;
using Nexora.Application.Clients.DTOs;

namespace Nexora.Application.Clients.Validators;

public static class ClientDocumentUrlPolicy
{
    public static bool IsSafeDocumentUrl(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return false;
        var trimmed = url.Trim();

        if (trimmed.StartsWith('/'))
        {
            if (trimmed.StartsWith("//", StringComparison.Ordinal) ||
                trimmed.Contains("..", StringComparison.Ordinal) ||
                trimmed.Contains('\\'))
            {
                return false;
            }

            return trimmed.StartsWith("/api/v1/public/media/", StringComparison.OrdinalIgnoreCase)
                && trimmed.Length > "/api/v1/public/media/".Length;
        }

        if (Uri.TryCreate(trimmed, UriKind.Absolute, out var uri))
        {
            return uri.Scheme.Equals(Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase)
                || uri.Scheme.Equals(Uri.UriSchemeHttp, StringComparison.OrdinalIgnoreCase);
        }

        return false;
    }
}

public class CreateClientRequestValidator : AbstractValidator<CreateClientRequest>
{
    public CreateClientRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Client name is required.")
            .MaximumLength(200);

        RuleFor(x => x.PrimaryContactEmail)
            .NotEmpty().WithMessage("Primary contact email is required.")
            .EmailAddress().WithMessage("A valid primary contact email is required.")
            .MaximumLength(256);

        RuleFor(x => x.Website)
            .Must(url => Uri.TryCreate(url!.Trim(), UriKind.Absolute, out var u) &&
                         (u.Scheme == Uri.UriSchemeHttp || u.Scheme == Uri.UriSchemeHttps))
            .WithMessage("Website must be a valid http or https URL.")
            .When(x => !string.IsNullOrWhiteSpace(x.Website));
    }
}

public class UpdateClientRequestValidator : AbstractValidator<UpdateClientRequest>
{
    public UpdateClientRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Client name is required.")
            .MaximumLength(200);

        RuleFor(x => x.Website)
            .Must(url => Uri.TryCreate(url!.Trim(), UriKind.Absolute, out var u) &&
                         (u.Scheme == Uri.UriSchemeHttp || u.Scheme == Uri.UriSchemeHttps))
            .WithMessage("Website must be a valid http or https URL.")
            .When(x => !string.IsNullOrWhiteSpace(x.Website));
    }
}

public class CreateContactRequestValidator : AbstractValidator<CreateContactRequest>
{
    public CreateContactRequestValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty().WithMessage("Contact full name is required.")
            .MaximumLength(150);

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Contact email is required.")
            .EmailAddress().WithMessage("A valid contact email is required.")
            .MaximumLength(256);
    }
}

public class AddActivityRequestValidator : AbstractValidator<AddActivityRequest>
{
    public AddActivityRequestValidator()
    {
        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Activity description is required.")
            .MaximumLength(1000);
    }
}

public class CreateClientMilestoneRequestValidator : AbstractValidator<CreateClientMilestoneRequest>
{
    public CreateClientMilestoneRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Milestone title is required.")
            .MaximumLength(200);

        RuleFor(x => x.Description)
            .MaximumLength(1000)
            .When(x => x.Description != null);
    }
}

public class CreateClientDocumentRequestValidator : AbstractValidator<CreateClientDocumentRequest>
{
    public CreateClientDocumentRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Document title is required.")
            .MaximumLength(200);

        RuleFor(x => x.FileUrl)
            .NotEmpty().WithMessage("FileUrl is required.")
            .MaximumLength(1000)
            .Must(ClientDocumentUrlPolicy.IsSafeDocumentUrl)
            .WithMessage("FileUrl must use https://, http://, or a safe /api/v1/public/media/ path.");
    }
}
