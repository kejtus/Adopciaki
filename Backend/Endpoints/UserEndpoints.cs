using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class UserEndpoints
{

    const string AddUserEndpoints = "AddUser";


    internal static Task<User?> GetCurrentUserAsync(AppDbContext db, HttpContext context)
    {
        var subject = context.User.FindFirst("sub")?.Value;
        return subject is null
            ? Task.FromResult<User?>(null)
            : db.User.SingleOrDefaultAsync(user => user.ClerkUserId == subject);
    }

    public static void MapUserEndpoints(this WebApplication web)
    {

        var user = web.MapGroup("/user").RequireAuthorization();

        user.MapGet("/me", async (AppDbContext db, HttpContext context) =>
        {
            var current = await GetCurrentUserAsync(db, context);
            return current is null
                ? Results.NotFound()
                : Results.Ok(new { current.UserId, current.Name, current.Role });
        });

        // GET ALL users      

        user.MapGet("/", async (AppDbContext db, HttpContext context) =>
        {
            if ((await GetCurrentUserAsync(db, context))?.Role != UserRole.SuperKasia)
                return Results.Forbid();

            var users = await db.User.ToListAsync();

            return Results.Ok(users);
        });


        // GET user BY ID

        user.MapGet("/{id}", async (int id, AppDbContext db, HttpContext context) =>
        {
            var current = await GetCurrentUserAsync(db, context);
            if (current is null || (current.UserId != id && current.Role != UserRole.SuperKasia))
                return Results.Forbid();

            var users = await db.User.FindAsync(id);

            return users is null ? Results.NotFound() : Results.Ok(users);
        })
            .WithName(AddUserEndpoints);

        //Kocham Kasie<3


        //POST

        user.MapPost("/", async (AddUserDTO newUser, AppDbContext db, HttpContext httpContext) =>
        {

            var clerkUserId = httpContext.User.FindFirst("sub")?.Value;
            if (clerkUserId is null) return Results.Unauthorized();

            if (newUser.Role is not (UserRole.User or UserRole.PrivateOwner or UserRole.ShelterOwner))
                return Results.BadRequest("Nieprawidłowy typ konta.");

            if (await db.User.AnyAsync(user => user.ClerkUserId == clerkUserId))
                return Results.Conflict("Profil tego konta już istnieje.");

            var isShelterOwner = newUser.Role == UserRole.ShelterOwner;
            var shelterName = newUser.OrganizationName?.Trim();
            var taxId = newUser.TaxId?.Trim();
            var shelterAddress = newUser.ShelterAddress;

            if (isShelterOwner && (
                string.IsNullOrWhiteSpace(shelterName) || shelterName.Length > 50 ||
                taxId is null || taxId.Length != 10 || !taxId.All(char.IsAsciiDigit) ||
                shelterAddress is null || string.IsNullOrWhiteSpace(shelterAddress.Street) ||
                string.IsNullOrWhiteSpace(shelterAddress.City) || string.IsNullOrWhiteSpace(shelterAddress.PostalCode)))
            {
                return Results.BadRequest("Podaj nazwę schroniska, 10-cyfrowy NIP i pełny adres schroniska.");
            }

            var userEntity = new User
            {
                ClerkUserId = clerkUserId,
                Name = newUser.Name,
                UserEmail = newUser.UserEmail,
                UserNumber = newUser.UserNumber,
                Address = newUser.Address,
                Role = newUser.Role,
                VerificationStatus = newUser.Role == UserRole.User
                    ? VerificationStatus.NotRequired
                    : VerificationStatus.Pending,
                OrganizationName = isShelterOwner ? shelterName : null,
                TaxId = isShelterOwner ? taxId : null,
            };

            if (isShelterOwner && shelterName is not null && shelterAddress is not null)
            {
                userEntity.Shelters.Add(new Shelters
                {
                    ShelterName = shelterName,
                    Address = new ShelterAddress
                    {
                        Street = shelterAddress.Street.Trim(),
                        City = shelterAddress.City.Trim(),
                        PostalCode = shelterAddress.PostalCode.Trim(),
                    },
                });
            }

            db.User.Add(userEntity);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(AddUserEndpoints, new { id = userEntity.UserId }, new { userEntity.UserId });
        });


        // PUT

        user.MapPut("/{id}", async (int id, UpdateUserDTO updatedUser, AppDbContext db, HttpContext context) =>
        {
            var current = await GetCurrentUserAsync(db, context);
            if (current is null || (current.UserId != id && current.Role != UserRole.SuperKasia))
                return Results.Forbid();

            var wantedUser = await db.User.FindAsync(id);

            if (wantedUser is null) return Results.NotFound("Nie znaleziono użytkownika o podanym id");

            wantedUser.UserEmail = updatedUser.UserEmail;
            wantedUser.Address = updatedUser.Address;
            if (current.Role == UserRole.SuperKasia)
            {
                wantedUser.Role = updatedUser.Role;
                wantedUser.VerificationStatus = updatedUser.VerificationStatus;
            }

            await db.SaveChangesAsync();
            return Results.Ok(wantedUser);
        });

        // DELETE 

        user.MapDelete("/{id}", async (int id, AppDbContext db, HttpContext context) =>
        {
            var current = await GetCurrentUserAsync(db, context);
            if (current?.Role != UserRole.SuperKasia)
                return Results.Forbid();

            var wantedUser = await db.User.FindAsync(id);

            if (wantedUser is null) return Results.NotFound("Nie znaleziono użytkownika o podanym id");

            if (await db.PetReservations.AnyAsync(reservation => reservation.RequesterId == id))
                return Results.Conflict("Najpierw anuluj aktywne rezerwacje tego konta.");

            db.User.Remove(wantedUser);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }

}
