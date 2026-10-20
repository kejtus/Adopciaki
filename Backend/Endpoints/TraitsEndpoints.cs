using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class TraitsEndpoints
{
    const string TraitByIdEndpoint = "TraitById";

    public static void MapTraitsEndpoints(this WebApplication web)
    {
        var traits = web.MapGroup("/traits");

        traits.MapGet("/", async (AppDbContext db) =>
        {
            var traitList = await db.Traits.ToListAsync();

            return Results.Ok(traitList);
        });

        traits.MapGet("/{id}", async (int id, AppDbContext db) =>
        {
            var trait = await db.Traits.FindAsync(id);

            if (trait is null) return Results.NotFound("Nie znaleziono cechy o podanym ID");

            return Results.Ok(trait);
        }).WithName(TraitByIdEndpoint);

        traits.MapPost("/", async (AddTraitDTO newTrait, AppDbContext db) =>
        {
            var trait = new Trait
            {
                TraitName = newTrait.TraitName
            };

            db.Traits.Add(trait);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(TraitByIdEndpoint, new { id = trait.TraitId }, trait);
        });

        traits.MapDelete("/{id}", async (int id, AppDbContext db) =>
        {
            var trait = await db.Traits.FindAsync(id);

            if (trait is null) return Results.NotFound("Nie znaleziono cechy o podanym ID");

            db.Traits.Remove(trait);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }
}