namespace CourseCatalog.Api.Dtos;

public sealed record CourseRequest([CourseTitle] string? Title, string? Description);
