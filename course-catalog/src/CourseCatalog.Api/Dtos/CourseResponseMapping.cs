using CourseCatalog.Api.Models;

namespace CourseCatalog.Api.Dtos;

public static class CourseResponseMapping
{
    public static CourseResponse ToResponse(this Course course) =>
        new(course.Id, course.Title, course.Description);
}
