using System.ComponentModel.DataAnnotations;
using CourseCatalog.Api.Models;

namespace CourseCatalog.Api.Dtos;

[AttributeUsage(AttributeTargets.Parameter | AttributeTargets.Property)]
public sealed class CourseTitleAttribute : ValidationAttribute
{
    private const string RequiredMessage = "Title is required.";

    private static readonly string LengthMessage =
        $"Title must be between {Course.TitleMinLength} and {Course.TitleMaxLength} characters.";

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        var title = (value as string)?.Trim();
        if (string.IsNullOrEmpty(title))
        {
            return new ValidationResult(RequiredMessage);
        }

        if (title.Length < Course.TitleMinLength || title.Length > Course.TitleMaxLength)
        {
            return new ValidationResult(LengthMessage);
        }

        return ValidationResult.Success;
    }
}
