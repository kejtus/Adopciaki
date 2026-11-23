using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace Backend.Endpoints;

public static class SheltersEndpoints
{
    private sealed record ShelterPage(int SheltersId, string ShelterName, ShelterAddress Address, int? UserId, bool HasLogo);

    private static readonly Expression<Func<Shelters, ShelterPage>> PublicDetails = shelter =>
        new ShelterPage(shelter.SheltersId, shelter.ShelterName, shelter.Address, shelter.UserId, shelter.LogoContentType != null);

    public static void MapSheltersEndpoints(this WebApplication web)
    {
        var shelters = web.MapGroup("/shelter");

        shelters.MapGet("/", async (AppDbContext db) =>
            Results.Ok(await db.Shelters.OrderBy(shelter => shelter.ShelterName)
                .Select(PublicDetails).ToListAsync()));

        shelters.MapGet("/{id:int}", async (int id, AppDbContext db) =>
        {
            var shelter = await db.Shelters.Where(shelter => shelter.SheltersId == id)
                .Select(PublicDetails).SingleOrDefaultAsync();
            return shelter is null ? Results.NotFound() : Results.Ok(shelter);
        }).WithName("AddShelters");

        shelters.MapPut("/{id:int}", async (int id, UpdateShelterDTO input, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role != UserRole.ShelterOwner) return Results.Forbid();

            var shelter = await db.Shelters.Include(shelter => shelter.Address)
                .SingleOrDefaultAsync(shelter => shelter.SheltersId == id && shelter.UserId == owner.UserId);
            if (shelter is null) return Results.NotFound();

            shelter.ShelterName = input.ShelterName;
            shelter.Address.Street = input.Address.Street;
            shelter.Address.City = input.Address.City;
            shelter.Address.PostalCode = input.Address.PostalCode;
            shelter.Address.Latitude = input.Address.Latitude;
            shelter.Address.Longitude = input.Address.Longitude;

            await db.SaveChangesAsync();
            return Results.Ok(new ShelterPage(
                shelter.SheltersId, shelter.ShelterName, shelter.Address, shelter.UserId, shelter.LogoContentType != null));
        }).RequireAuthorization();

        shelters.MapGet("/{id:int}/logo", async (int id, AppDbContext db, HttpContext context) =>
        {
            var image = await db.Shelters.Where(shelter => shelter.SheltersId == id && shelter.LogoContentType != null)
                .Select(shelter => new { shelter.Logo, shelter.LogoContentType }).SingleOrDefaultAsync();

            if (image?.Logo is null || image.LogoContentType is null) return Results.NotFound();

            context.Response.Headers.CacheControl = "no-cache";
            context.Response.Headers.XContentTypeOptions = "nosniff";
            return Results.Bytes(image.Logo, image.LogoContentType);
        });

        shelters.MapPut("/{id:int}/logo", async (int id, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role != UserRole.ShelterOwner) return Results.Forbid();

            var ownedShelters = db.Shelters.Where(shelter => shelter.SheltersId == id && shelter.UserId == owner.UserId);
            if (!await ownedShelters.AnyAsync()) return Results.NotFound();

            if (context.Request.ContentLength > ImageUploads.MaxBytes)
                return Results.BadRequest("Logo może mieć maksymalnie 2 MB.");

            var buffer = new byte[ImageUploads.MaxBytes + 1];
            var length = await context.Request.Body.ReadAtLeastAsync(buffer, buffer.Length, false, context.RequestAborted);
            if (length > ImageUploads.MaxBytes) return Results.BadRequest("Logo może mieć maksymalnie 2 MB.");

            var image = buffer[..length];
            var contentType = ImageUploads.GetContentType(image);
            if (contentType is null) return Results.BadRequest("Wybierz obraz PNG, JPG lub WebP.");

            var updated = await ownedShelters.ExecuteUpdateAsync(setters => setters
                .SetProperty(shelter => shelter.Logo, image)
                .SetProperty(shelter => shelter.LogoContentType, contentType));

            return updated == 0 ? Results.NotFound() : Results.NoContent();
        }).RequireAuthorization();

        shelters.MapDelete("/{id:int}", async (int id, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role != UserRole.ShelterOwner) return Results.Forbid();

            var shelter = await db.Shelters
                .SingleOrDefaultAsync(shelter => shelter.SheltersId == id && shelter.UserId == owner.UserId);
            if (shelter is null) return Results.NotFound();

            if (await db.Pets.AnyAsync(pet => pet.ShelterId == id))
                return Results.Conflict("Schronisko ma przypisane zwierzęta.");

            db.Shelters.Remove(shelter);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();
    }

}
