using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;
using UkayShop.Api.Models.Entities;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(UkayShopDbContext dbContext, IPasswordHasher<User> passwordHasher) : ControllerBase
{
    private const string CustomerRole = "Customer";

    [HttpPost("register")]
    public async Task<ActionResult<CurrentUserResponse>> Register(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();

        if (await dbContext.Users.AnyAsync(user => user.Email == email, cancellationToken))
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                detail: "An account with this email already exists.");
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            ContactNumber = request.ContactNumber,
            Address = request.Address.Trim(),
            UserRole = CustomerRole
        };
        user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Created(
            "/api/auth/me",
            new CurrentUserResponse(user.UserId, user.FullName, user.Email, user.UserRole));
    }

    [HttpPost("login")]
    public async Task<ActionResult<CurrentUserResponse>> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();
        var user = await dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(user => user.Email == email, cancellationToken);

        if (user is null || !PasswordMatches(user, request.Password))
        {
            return Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                detail: "Invalid email or password.");
        }

        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            CreatePrincipal(user));

        return new CurrentUserResponse(user.UserId, user.FullName, user.Email, user.UserRole);
    }

    private bool PasswordMatches(User user, string password)
    {
        var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, password);
        return result != PasswordVerificationResult.Failed;
    }

    private static ClaimsPrincipal CreatePrincipal(User user)
    {
        Claim[] claims =
        [
            new(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new(ClaimTypes.Name, user.FullName),
            new(ClaimTypes.Role, user.UserRole)
        ];
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        return new ClaimsPrincipal(identity);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<CurrentUserResponse>> GetCurrentUser(CancellationToken cancellationToken)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var currentUser = await dbContext.Users
            .AsNoTracking()
            .Where(user => user.UserId == userId)
            .Select(user => new CurrentUserResponse(user.UserId, user.FullName, user.Email, user.UserRole))
            .FirstOrDefaultAsync(cancellationToken);

        if (currentUser is null)
        {
            return Unauthorized();
        }

        return currentUser;
    }
}
