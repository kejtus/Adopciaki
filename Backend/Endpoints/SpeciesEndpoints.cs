using System.IO.Pipelines;
using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class SpeciesEndpoints
{
    const string AddSpeciesEndpoint = "AddSpecies";
    public static async void MapSpeciesEndpoints(this WebApplication web)
    {
        var gatunek = web.MapGroup("/species");

        //GET ALL SPECIES

        gatunek.MapGet("/", async (AppDbContext db)=>
        {
            var species = await db.Species.ToListAsync();

            return Results.Ok(species);
        });

        //GET SPECIES (czemu to ma jedna forme wgl) BY ID

        gatunek.MapGet("/{id}", async (int id, AppDbContext db) =>
        {
           var species = await db.Species.FindAsync(id);

           if (species is null) return Results.NotFound("Nie znaleziono takiego gatunku");

           return Results.Ok(species);
        })
            .WithName(AddSpeciesEndpoint);

        //POST SPECIES

        gatunek.MapPost("/", async (AddSpeciesDTO newSpecies, AppDbContext db) =>
        {
           var species = new Species
            {
                SpeciesName = newSpecies.SpeciesName
            };

            db.Species.Add(species);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(AddSpeciesEndpoint, new { id = species.SpeciesId}, species);
        });


        //DELETE BY ID

        gatunek.MapDelete("/{id}", async (int id, AppDbContext db) =>
        {
            var species = await db.Species.FindAsync(id);

            if (species is null) return Results.BadRequest("Nie ma takiego gatunku cymbale");

            db.Species.Remove(species);
            await db.SaveChangesAsync();

            return Results.NoContent();

        });
    }
}