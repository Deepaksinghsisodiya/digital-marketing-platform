using System.Text.Json;
using FluentValidation;
using Nexora.Application.Leads.DTOs;

namespace Nexora.Application.Leads.Validators;

public class SubmitFormRequestValidator : AbstractValidator<SubmitFormRequest>
{
    public SubmitFormRequestValidator()
    {
        RuleFor(x => x.FullName)
            .NotEmpty().WithMessage("Full name is required.")
            .MaximumLength(200);

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("A valid email address is required.")
            .MaximumLength(256);

        RuleFor(x => x.Phone)
            .MaximumLength(40)
            .When(x => x.Phone != null);

        RuleFor(x => x.Company)
            .MaximumLength(200)
            .When(x => x.Company != null);

        RuleFor(x => x.Region)
            .MaximumLength(16)
            .When(x => x.Region != null);
    }
}

public class SaveFormDefinitionRequestValidator : AbstractValidator<SaveFormDefinitionRequest>
{
    public SaveFormDefinitionRequestValidator()
    {
        RuleFor(x => x.FormKey)
            .NotEmpty().WithMessage("Form key is required.")
            .MaximumLength(100)
            .Matches(@"^[a-z0-9_-]+$").WithMessage("Form key must contain only lowercase letters, numbers, underscores, and hyphens.");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Form name is required.")
            .MaximumLength(120);

        RuleFor(x => x.SchemaJson)
            .NotEmpty().WithMessage("SchemaJson is required.")
            .Must(BeValidJsonArray).WithMessage("SchemaJson must be a valid JSON array.");

        RuleFor(x => x.SettingsJson)
            .NotEmpty().WithMessage("SettingsJson is required.")
            .Must(BeValidJsonObject).WithMessage("SettingsJson must be a valid JSON object.");
    }

    private static bool BeValidJsonArray(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return false;
        try
        {
            using var doc = JsonDocument.Parse(json);
            return doc.RootElement.ValueKind == JsonValueKind.Array;
        }
        catch (JsonException)
        {
            return false;
        }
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

public class AddLeadNoteRequestValidator : AbstractValidator<AddLeadNoteRequest>
{
    public AddLeadNoteRequestValidator()
    {
        RuleFor(x => x.Note)
            .NotEmpty().WithMessage("Note content is required.")
            .MaximumLength(4000);
    }
}

public class PublicUnsubscribeRequestValidator : AbstractValidator<PublicUnsubscribeRequest>
{
    public PublicUnsubscribeRequestValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("A valid email address is required.")
            .EmailAddress().WithMessage("A valid email address is required.")
            .MaximumLength(256);
    }
}

public class BulkLeadActionDtoValidator : AbstractValidator<BulkLeadActionDto>
{
    public BulkLeadActionDtoValidator()
    {
        RuleFor(x => x.LeadIds)
            .NotEmpty().WithMessage("At least one lead ID is required.");

        RuleFor(x => x.Action)
            .NotEmpty().WithMessage("Bulk action is required.");
    }
}
