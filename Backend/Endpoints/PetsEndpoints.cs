using Backend.Data;
using Backend.Dtos;
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class PetsEndpoints
{

    const string AddPetEndpoint = "AddPet";


    public static async void MapPetsEndpoints(this WebApplication web)
    {

        var zwierzeta = web.MapGroup("/pets");

        // GET ALL PETS           

        zwierzeta.MapGet("/", async (AppDbContext db) =>
        {
            var pets = await db.Pets.ToListAsync();

            return Results.Ok(pets);
        });


        // GET PET BY ID

        zwierzeta.MapGet("/{id}", async (int id, AppDbContext db) =>
        {
            var pet = await db.Pets.FindAsync(id);

            return pet is null ? Results.NotFound() : Results.Ok(pet);
        })
            .WithName(AddPetEndpoint);

        //Kocham Kasie<3


        //POST

        zwierzeta.MapPost("/", async (AddPetDTO newPet, AppDbContext db) =>
        {

            // ---walidacja---
            var species = await db.Species.FindAsync(newPet.SpeciesId); // <- species to tabela
            if (species is null)
            {
                return Results.BadRequest("Podany gatunek nie istnieje");
            }

            var shelter = await db.Shelters.FindAsync(newPet.ShelterId);
            if (shelter is null)
            {
                return Results.BadRequest("Podane schronisko nie istnieje");
            }

            // sprawdzenie czy w enumie sa podane dane
            // TryParse - konwertuje wartosc wpisana przez klienta i sprawdza czy istnieje takie cos
            // (np wpisuje ze stan Healthy i mam enuma petStatus i konwertuje na petStatus.Healthy i sprawdza czy taki jest)
            // zwraca true jesli tak, false jesli nie

            if (!Enum.TryParse<petStatus>(newPet.Status, true, out var status))
            {
                return Results.BadRequest("Nieprawidlowy status zwierzecia");
            }

            if (Enum.TryParse<petReservations>(newPet.Reservation, true, out var reservation))
            {
                return Results.BadRequest("Nieprawidlowy status rezerwacji");
            }
            // ---------------

            var pet = new Pet
            {
                Name = newPet.Name,
                SpeciesId = newPet.SpeciesId,
                Species = species,
                Age = newPet.Age,
                petStatus = status,
                petReservation = reservation,
                ShelterId = newPet.ShelterId,
                Shelter = shelter    
            };

            db.Pets.Add(pet);
            await db.SaveChangesAsync();

            return Results.CreatedAtRoute(AddPetEndpoint, new { id = pet.PetId }, pet);
        });


        // PUT

        zwierzeta.MapPut("/{id}", async (int id, UpdatePetStatusDTO updatedPet, AppDbContext db) =>
        {
            var wantedPet = await db.Pets.FindAsync(id);

            if (wantedPet is null)
            {
                return Results.NotFound();
            }

            if (!Enum.TryParse<petStatus>(updatedPet.Status, true, out var status))
            {
                return Results.BadRequest("Nieprawidlowy status zwierzecia");
            }

            var shelter = await db.Shelters.FindAsync(updatedPet.ShelterId);
            if (shelter is null)
            {
                return Results.BadRequest("Podane schronisko nie istnieje");
            }

            wantedPet.ShelterId = updatedPet.ShelterId;
            wantedPet.Shelter = shelter;
            wantedPet.Age = updatedPet.Age;
            wantedPet.petStatus = status;

            await db.SaveChangesAsync();
            return Results.Ok(wantedPet);
        });

        // DELETE 

        zwierzeta.MapDelete("/{id}", async (int id, AppDbContext db) =>
        {
            var wantedPet = await db.Pets.FindAsync(id);

            if (wantedPet is null)
            {
                return Results.NotFound("Nie ma takiego zwierzecia");
            }

            db.Pets.Remove(wantedPet);
            await db.SaveChangesAsync();

            return Results.NoContent();
        });
    }

}
