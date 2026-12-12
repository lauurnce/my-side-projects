using System.ComponentModel.DataAnnotations;

namespace CourseCatalog.Api.Models;

public sealed class Course
{
    public const int TitleMinimumLength = 3;
    public const int TitleMaximumLength = 100;

    public int Id { get; set; }

    [MaxLength(TitleMaximumLength)]
    public required string Title { get; set; }

    public string? Description { get; set; }
}
