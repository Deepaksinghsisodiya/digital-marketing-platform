using FluentValidation;
using Nexora.Application.Blog.DTOs;

namespace Nexora.Application.Blog.Validators;

public class CreateBlogPostRequestValidator : AbstractValidator<CreateBlogPostRequest>
{
    public CreateBlogPostRequestValidator()
    {
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("Blog post slug is required.")
            .MaximumLength(200)
            .Matches(@"^[a-z0-9-]+$").WithMessage("Blog post slug must contain only lowercase letters, numbers, and hyphens.");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Blog post title is required.")
            .MaximumLength(200);

        RuleFor(x => x.ContentHtml)
            .NotEmpty().WithMessage("Blog post content is required.");
    }
}

public class UpdateBlogPostRequestValidator : AbstractValidator<UpdateBlogPostRequest>
{
    public UpdateBlogPostRequestValidator()
    {
        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("Blog post slug is required.")
            .MaximumLength(200)
            .Matches(@"^[a-z0-9-]+$").WithMessage("Blog post slug must contain only lowercase letters, numbers, and hyphens.");

        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Blog post title is required.")
            .MaximumLength(200);

        RuleFor(x => x.ContentHtml)
            .NotEmpty().WithMessage("Blog post content is required.");
    }
}
