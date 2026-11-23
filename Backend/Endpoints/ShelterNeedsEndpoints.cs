using Backend.Data;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class ShelterNeedsEndpoints
{
    private sealed record NewNeed(ShelterNeedCategory? Category, string? Description);

    public static void MapShelterNeedsEndpoints(this WebApplication app)
    {
        var needs = app.MapGroup("/shelter/{id:int}/needs");

        needs.MapGet("/", async (int id, AppDbContext db, HttpContext context) =>
        {
            context.Response.Headers.CacheControl = "no-store";
            var current = await UserEndpoints.GetCurrentUserAsync(db, context);
            int? currentId = current?.UserId;
            return Results.Ok(await db.ShelterNeeds.Where(need => need.ShelterId == id)
                .OrderByDescending(need => need.ShelterNeedId)
                .Select(need => new
                {
                    need.ShelterNeedId,
                    need.Category,
                    need.Description,
                    Pledged = need.DonorId != null,
                    PledgedByMe = currentId != null && need.DonorId == currentId
                }).ToListAsync());
        });

        needs.MapPost("/", async (int id, NewNeed input, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role != UserRole.ShelterOwner) return Results.Forbid();
            if (!await db.Shelters.AnyAsync(shelter => shelter.SheltersId == id && shelter.UserId == owner.UserId))
                return Results.NotFound();

            var description = input.Description?.Trim();
            if (input.Category is not { } category || !Enum.IsDefined(category) ||
                string.IsNullOrWhiteSpace(description) || description.Length > 300)
                return Results.BadRequest("Wybierz kategorię i podaj opis potrzeby (maksymalnie 300 znaków).");

            var need = new ShelterNeed { ShelterId = id, Category = category, Description = description };
            db.ShelterNeeds.Add(need);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();

        needs.MapDelete("/{needId:int}", async (int id, int needId, AppDbContext db, HttpContext context) =>
        {
            var owner = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (owner?.Role != UserRole.ShelterOwner) return Results.Forbid();
            var removed = await db.ShelterNeeds
                .Where(need => need.ShelterId == id && need.ShelterNeedId == needId && need.Shelter.UserId == owner.UserId)
                .ExecuteDeleteAsync();
            return removed == 0 ? Results.NotFound() : Results.NoContent();
        }).RequireAuthorization();

        needs.MapPut("/{needId:int}/pledge", async (int id, int needId, AppDbContext db, HttpContext context) =>
        {
            var donor = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (donor is null) return Results.Forbid();

            var updated = await db.ShelterNeeds.Where(need =>
                    need.ShelterId == id && need.ShelterNeedId == needId &&
                    need.Shelter.UserId != donor.UserId && (need.DonorId == null || need.DonorId == donor.UserId))
                .ExecuteUpdateAsync(setters => setters.SetProperty(need => need.DonorId, donor.UserId));
            return updated == 0
                ? Results.Conflict("Ta potrzeba jest już niedostępna do zadeklarowania.")
                : Results.NoContent();
        }).RequireAuthorization();

        needs.MapDelete("/{needId:int}/pledge", async (int id, int needId, AppDbContext db, HttpContext context) =>
        {
            var donor = await UserEndpoints.GetCurrentUserAsync(db, context);
            if (donor is null) return Results.Forbid();

            await db.ShelterNeeds.Where(need =>
                    need.ShelterId == id && need.ShelterNeedId == needId && need.DonorId == donor.UserId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(need => need.DonorId, (int?)null));
            return Results.NoContent();
        }).RequireAuthorization();
    }
}
