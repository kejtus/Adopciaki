using System.IO.Pipelines;
using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;

namespace Backend.Endpoints;

public static class SheltersEndpoints
{
    const string GetSheltersEndpoint = "AddShelters";

    public static void MapSheltersEndpoints(this WebApplication web){
        var schronisko = web.MapGroup("/shelter");

        // get all schroniskas
        schronisko.MapGet("/", async (AppDbContext db) =>
        {
            var shelters = await db.Shelters.ToListAsync();

            return Results.Ok(shelters);
        });

        // get schroniskos by id
        schronisko.MapGet("/{id}", async (int id, AppDbContext db) =>
        {
            var shelters = await db.Shelters.FindAsync(id);

            if (shelters is null) return Results.NotFound("Brak schroniska o podanym ID");

            return Results.Ok(shelters);

        }).WithName(GetSheltersEndpoint);

        // dodawanie sheltersa
        schronisko.MapPost("/", async (AddShelterDTO newShelter, AppDbContext db) =>
        {
            var owner = await db.Owners.FindAsync(newShelter.OwnerId);

            if (owner is null) return Results.BadRequest("Właściciel nie istnieje");

            var schronisko = new Shelters
            {
                ShelterName = newShelter.ShelterName,
                Address = newShelter.Address,
                OwnerId = newShelter.OwnerId,
                Owner = owner
            };

            db.Shelters.Add(schronisko);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(GetSheltersEndpoint, new { id = schronisko.SheltersId}, schronisko);
        });

        // usuowanie shelter
        schronisko.MapDelete("/{id}", async (int id, AppDbContext db) =>
        {
            var shelter = await db.Shelters.FindAsync(id);

            if (shelter is null) return Results.NotFound("Nie znaleziono schroniska o podanym ID");

            db.Shelters.Remove(shelter);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });

        //zmien cos w schronisku
        schronisko.MapPut("/{id}", async (int id, UpdateShelterDTO updatedShelter, AppDbContext db) =>
        {
            var Schronisko = await db.Shelters.FindAsync(id);

            if (Schronisko is null) return Results.NotFound("Brak schroniska o podanym ID");

            Schronisko.ShelterName = updatedShelter.ShelterName;
            Schronisko.Address = updatedShelter.Address;

            await db.SaveChangesAsync();
            return Results.Ok(updatedShelter);
        });
    }
}