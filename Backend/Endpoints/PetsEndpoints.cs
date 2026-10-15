using Backend.Dtos;

namespace Backend.Endpoints;

public static class PetsEndpoints
{

    const string AddPetEndpoint = "AddPet";

    private static readonly List<PetsDto> pets = [
    new PetsDto(1, 3, "Andrzej", "Do adopcji", "Kundelek", 4),
    new PetsDto(2, 3, "Bubcia", "Adoptowany", "Nerowa", 12),
    new PetsDto(3, 4, "Fani", "Do adopcji", "Yorksire Terrier", 13)
];

    public static void MapPetsEndpoints(this WebApplication web)
    {

        var zwierzeta = web.MapGroup("/pets");

        // GET           

        zwierzeta.MapGet("/", () => pets);

        zwierzeta.MapGet("/{id}", (int id) =>
        {
            var q_pet = pets.Find(pets => pets.ID == id);

            return q_pet is null ? Results.NotFound() : Results.Ok(q_pet);
        })
            .WithName(AddPetEndpoint);

        //Kocham Kasie<3


        //POST
        zwierzeta.MapPost("/", (AddPetDto newPet) =>
        {
            PetsDto pet = new(
                pets.Count + 1,
                newPet.Shelter_ID,
                newPet.Name,
                newPet.Status,
                newPet.Species,
                newPet.Age
            );
            pets.Add(pet);

            return Results.CreatedAtRoute(AddPetEndpoint, new { id = pet.ID }, pets);
        });

        // PUT

        zwierzeta.MapPut("/{id}", (int id, UpdatePetStatusDto updatedPet) =>
        {
            var idx = pets.FindIndex(pet => pet.ID == id);

            if (idx == -1)
            {
                return Results.NotFound();
            }

            var tempPet = pets[idx];


            pets[idx] = new PetsDto(
                tempPet.ID,
                updatedPet.Shelter_ID,
                tempPet.Name,
                updatedPet.Status,
                tempPet.Species,
                updatedPet.Age
            );

            return Results.NoContent();
        });

        // DELETE 

        zwierzeta.MapDelete("/{id}", (int id) =>
        {
            pets.RemoveAll(pets => pets.ID == id);

            return Results.NoContent();
        });
    }

}
