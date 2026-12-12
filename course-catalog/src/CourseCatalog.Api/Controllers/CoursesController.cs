using CourseCatalog.Api.Data;
using CourseCatalog.Api.Dtos;
using CourseCatalog.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CourseCatalog.Api.Controllers;

[ApiController]
[Route("api/courses")]
public sealed class CoursesController(CatalogDbContext catalog) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<CourseResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<CourseResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var courses = await catalog.Courses
            .AsNoTracking()
            .OrderBy(course => course.Title)
            .ThenBy(course => course.Id)
            .ToListAsync(cancellationToken);

        return courses.Select(course => course.ToResponse()).ToList();
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType<CourseResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CourseResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var course = await catalog.Courses
            .AsNoTracking()
            .FirstOrDefaultAsync(course => course.Id == id, cancellationToken);

        if (course is null)
        {
            return NotFound();
        }

        return course.ToResponse();
    }

    [HttpPost]
    [ProducesResponseType<CourseResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CourseResponse>> Create(CourseRequest request, CancellationToken cancellationToken)
    {
        var course = new Course
        {
            Title = CleanTitle(request.Title),
            Description = CleanDescription(request.Description),
        };

        catalog.Courses.Add(course);
        await catalog.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = course.Id }, course.ToResponse());
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Update(int id, CourseRequest request, CancellationToken cancellationToken)
    {
        var course = await catalog.Courses.FindAsync([id], cancellationToken);
        if (course is null)
        {
            return NotFound();
        }

        course.Title = CleanTitle(request.Title);
        course.Description = CleanDescription(request.Description);
        await catalog.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var course = await catalog.Courses.FindAsync([id], cancellationToken);
        if (course is null)
        {
            return NotFound();
        }

        catalog.Courses.Remove(course);
        await catalog.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    private static string CleanTitle(string? title) => (title ?? string.Empty).Trim();

    private static string? CleanDescription(string? description) =>
        string.IsNullOrWhiteSpace(description) ? null : description.Trim();
}
