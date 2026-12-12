using System.Net;
using System.Net.Http.Json;
using System.Text;
using CourseCatalog.Api.Dtos;
using CourseCatalog.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace CourseCatalog.Api.Tests;

public sealed class CoursesApiTests(CatalogApiFactory factory) : IClassFixture<CatalogApiFactory>
{
    private const string CoursesUrl = "/api/courses";
    private const string MissingCourseUrl = $"{CoursesUrl}/999999";
    private const string ProblemJson = "application/problem+json";
    private const string TenCharacters = "abcdefghij";
    private const string TooLongTitle =
        $"{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}{TenCharacters}k";

    private readonly HttpClient client = factory.CreateClient();

    [Fact]
    public async Task List_ReturnsOkWithAnArray()
    {
        var response = await client.GetAsync(CoursesUrl);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var courses = await response.Content.ReadFromJsonAsync<CourseResponse[]>();
        Assert.NotNull(courses);
    }

    [Fact]
    public async Task List_OrdersByTitleThenId()
    {
        var later = await CreateCourseAsync("Ordering check B", null);
        var firstOfPair = await CreateCourseAsync("Ordering check A", null);
        var secondOfPair = await CreateCourseAsync("Ordering check A", null);

        var courses = await client.GetFromJsonAsync<CourseResponse[]>(CoursesUrl);

        Assert.NotNull(courses);
        var orderingIds = courses
            .Where(course => course.Title.StartsWith("Ordering check"))
            .Select(course => course.Id);
        Assert.Equal([firstOfPair.Id, secondOfPair.Id, later.Id], orderingIds);
    }

    [Fact]
    public async Task Create_WithValidTitle_ReturnsCreatedWithLocationAndTrimmedTitle()
    {
        var response = await client.PostAsJsonAsync(CoursesUrl, new { title = "  Database Systems  " });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var course = await response.Content.ReadFromJsonAsync<CourseResponse>();
        Assert.NotNull(course);
        Assert.Equal("Database Systems", course.Title);
        Assert.Equal($"{CoursesUrl}/{course.Id}", response.Headers.Location?.AbsolutePath);
    }

    [Fact]
    public async Task GetById_AfterCreate_ReturnsTheCreatedCourse()
    {
        var created = await CreateCourseAsync("Operating Systems", "Processes and memory.");

        var course = await client.GetFromJsonAsync<CourseResponse>($"{CoursesUrl}/{created.Id}");

        Assert.Equal(created, course);
    }

    [Fact]
    public async Task Update_WithValidTitle_ReturnsNoContentAndSavesTheTrimmedChange()
    {
        var created = await CreateCourseAsync("Networks", null);

        var response = await client.PutAsJsonAsync(
            $"{CoursesUrl}/{created.Id}",
            new { title = "  Computer Networks  ", description = "  Routing and switching.  " });

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var course = await client.GetFromJsonAsync<CourseResponse>($"{CoursesUrl}/{created.Id}");
        Assert.Equal(new CourseResponse(created.Id, "Computer Networks", "Routing and switching."), course);
    }

    [Fact]
    public async Task Delete_ExistingCourse_ReturnsNoContentAndTheCourseIsGone()
    {
        var created = await CreateCourseAsync("Discrete Mathematics", null);

        var response = await client.DeleteAsync($"{CoursesUrl}/{created.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var getResponse = await client.GetAsync($"{CoursesUrl}/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    [Fact]
    public async Task GetById_MissingId_ReturnsNotFoundProblem()
    {
        var response = await client.GetAsync(MissingCourseUrl);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(ProblemJson, response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Update_WithBlankTitle_ReturnsBadRequestProblemWithTheTitleMessage()
    {
        var created = await CreateCourseAsync("Human Computer Interaction", null);

        var response = await client.PutAsJsonAsync($"{CoursesUrl}/{created.Id}", new { title = "  " });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(ProblemJson, response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();
        Assert.NotNull(problem);
        Assert.Equal(["Title is required."], problem.Errors["title"]);
    }

    [Fact]
    public async Task Update_MissingId_ReturnsNotFoundProblem()
    {
        var response = await client.PutAsJsonAsync(MissingCourseUrl, new { title = "Software Engineering" });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(ProblemJson, response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Delete_MissingId_ReturnsNotFoundProblem()
    {
        var response = await client.DeleteAsync(MissingCourseUrl);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(ProblemJson, response.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData("{}", "Title is required.")]
    [InlineData("""{"title":""}""", "Title is required.")]
    [InlineData("""{"title":"   "}""", "Title is required.")]
    [InlineData("""{"title":"ab"}""", "Title must be between 3 and 100 characters.")]
    [InlineData($$"""{"title":"{{TooLongTitle}}"}""", "Title must be between 3 and 100 characters.")]
    public async Task Create_WithInvalidTitle_ReturnsBadRequestProblemWithTheTitleMessage(string body, string message)
    {
        using var content = new StringContent(body, Encoding.UTF8, "application/json");

        var response = await client.PostAsync(CoursesUrl, content);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(ProblemJson, response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();
        Assert.NotNull(problem);
        var error = Assert.Single(problem.Errors);
        Assert.Equal("title", error.Key);
        Assert.Equal(message, Assert.Single(error.Value));
    }

    [Theory]
    [InlineData(Course.TitleMinimumLength)]
    [InlineData(Course.TitleMaximumLength)]
    public async Task Create_WithTitleAtLengthLimit_ReturnsCreated(int length)
    {
        var title = new string('a', length);

        var response = await client.PostAsJsonAsync(CoursesUrl, new { title });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task Create_WithBlankDescription_StoresNull()
    {
        var created = await CreateCourseAsync("Data Structures", "   ");

        var course = await client.GetFromJsonAsync<CourseResponse>($"{CoursesUrl}/{created.Id}");

        Assert.NotNull(course);
        Assert.Null(course.Description);
    }

    private async Task<CourseResponse> CreateCourseAsync(string title, string? description)
    {
        var response = await client.PostAsJsonAsync(CoursesUrl, new { title, description });
        response.EnsureSuccessStatusCode();
        var course = await response.Content.ReadFromJsonAsync<CourseResponse>();
        return course ?? throw new InvalidOperationException("Create returned no course.");
    }
}
