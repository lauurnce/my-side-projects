using System.ComponentModel.DataAnnotations;

namespace CourseCatalog.Api.Models;

public sealed class Course
{
    public const int TitleMinLength = 3;
    public const int TitleMaxLength = 100;

    public int Id { get; set; }

    [MaxLength(TitleMaxLength)]
    public required string Title { get; set; }

    public string? Description { get; set; }
}
