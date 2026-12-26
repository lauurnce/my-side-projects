using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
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
}
