using FluentValidation;
using Nexora.Application.CMS.DTOs;

namespace Nexora.Application.CMS.Validators;

public class CreatePageRequestValidator : AbstractValidator<CreatePageRequest>
{
    public CreatePageRequestValidator()
    {
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("Page slug is required.")
            .MaximumLength(160)
            .Matches(@"^[a-z0-9][a-z0-9\-/]*[a-z0-9]$|^[a-z0-9]$")
            .WithMessage("Page slug must contain only lowercase letters, numbers, hyphens, and '/' path separators.");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Page title is required.")
            .MaximumLength(200);

        RuleFor(x => x.Locale)
            .MaximumLength(16)
            .When(x => x.Locale != null);
    }
}

public class SaveDraftRequestValidator : AbstractValidator<SaveDraftRequest>
{
    public SaveDraftRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Page title is required.")
            .MaximumLength(200);

        RuleFor(x => x.VersionToken)
            .NotEmpty().WithMessage("VersionToken is required.");

        RuleFor(x => x.Blocks)
            .NotNull().WithMessage("Blocks collection is required.");
    }
}

public class SaveMenuRequestValidator : AbstractValidator<SaveMenuRequest>
{
    public SaveMenuRequestValidator()
    {
        RuleFor(x => x.Key)
            .NotEmpty().WithMessage("Menu key is required.")
            .MaximumLength(100)
            .Matches(@"^[a-z0-9-]+$").WithMessage("Menu key must contain only lowercase letters, numbers, and hyphens.");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Menu title is required.")
            .MaximumLength(200);
    }
}
