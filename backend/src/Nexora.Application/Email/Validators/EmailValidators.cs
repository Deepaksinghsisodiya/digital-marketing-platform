using FluentValidation;
using Nexora.Application.Email.DTOs;

namespace Nexora.Application.Email.Validators;

public class UpdateEmailTemplateRequestValidator : AbstractValidator<UpdateEmailTemplateRequest>
{
    public UpdateEmailTemplateRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Template name is required.")
            .MaximumLength(200);

        RuleFor(x => x.SubjectTemplate)
            .NotEmpty().WithMessage("Subject template is required.");

        RuleFor(x => x.BodyHtmlTemplate)
            .NotEmpty().WithMessage("Body HTML template is required.");
    }
}

public class SendTestEmailRequestValidator : AbstractValidator<SendTestEmailRequest>
{
    public SendTestEmailRequestValidator()
    {
        RuleFor(x => x.ToEmail)
            .NotEmpty().WithMessage("Recipient email is required.")
            .EmailAddress().WithMessage("A valid recipient email is required.");

        RuleFor(x => x.TemplateKey)
            .NotEmpty().WithMessage("TemplateKey is required.");
    }
}
