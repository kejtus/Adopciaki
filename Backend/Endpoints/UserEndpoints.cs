using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class UserEndpoints
{

    const string AddUserEndpoints = "AddUser";


    public static void MapUserEndpoints(this WebApplication web)
    {

        var user = web.MapGroup("/user").RequireAuthorization();

        // GET ALL users      

        user.MapGet("/", async (AppDbContext db) =>
        {
            var users = await db.User.ToListAsync();

            return Results.Ok(users);
        });


        // GET user BY ID

        user.MapGet("/{id}", async (int id, AppDbContext db) =>
        {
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

            var userEntity = new User
            {
                ClerkUserId = clerkUserId,
                Name = newUser.Name,
                UserEmail = newUser.UserEmail,
                UserNumber = newUser.UserNumber,
                Address = newUser.Address,
                Role = newUser.Role,
                VerificationStatus = newUser.VerificationStatus,
                OrganizationName = newUser.OrganizationName,
                TaxId = newUser.TaxId   
            };

            db.User.Add(userEntity);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(AddUserEndpoints, new { id = userEntity.UserId }, userEntity);
        });


        // PUT

        user.MapPut("/{id}", async (int id, UpdateUserDTO updatedUser, AppDbContext db) =>
        {
            var wantedUser = await db.User.FindAsync(id);

            if (wantedUser is null) return Results.NotFound("Nie znaleziono użytkownika o podanym id");

            wantedUser.UserEmail = updatedUser.UserEmail;
            wantedUser.Address = updatedUser.Address;
            wantedUser.Role = updatedUser.Role;
            wantedUser.VerificationStatus = updatedUser.VerificationStatus;

            await db.SaveChangesAsync();
            return Results.Ok(wantedUser);
        });

        // DELETE 

        user.MapDelete("/{id}", async (int id, AppDbContext db) =>
        {
            var wantedUser = await db.User.FindAsync(id);

            if (wantedUser is null) return Results.NotFound("Nie znaleziono użytkownika o podanym id");

            db.User.Remove(wantedUser);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }

}