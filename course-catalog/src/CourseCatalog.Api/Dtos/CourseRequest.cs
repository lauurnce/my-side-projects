namespace CourseCatalog.Api.Dtos;

public sealed record CourseRequest
{
    [CourseTitle]
    public string? Title { get; init; }

    public string? Description { get; init; }
}
