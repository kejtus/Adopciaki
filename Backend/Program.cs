using System.ComponentModel.DataAnnotations;
using System.IO.Pipelines;
using Backend.Dtos;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

List<PetsDto> pets = [
    new PetsDto(1, 3, "Andrzej", "Do adopcji", "Kundelek", 4),
    new PetsDto(2, 3, "Bubcia", "Adoptowany", "Nerowa", 12),
    new PetsDto(3, 4, "Fani", "Do adopcji", "Yorksire Terrier", 13)
];

// get /pets            

app.MapGet("/pets", () => pets);
app.MapGet("/pets/{id}", (int ID) => pets.Find(pets => pets.ID == ID))
    .WithName("AddPet");
//Kocham Kasie<3

//POST
app.MapPost("pets", (AddPetDto newPet) =>
{
    PetsDto pet = new(
        pets.Count + 1,
        newPet.Shelter_ID,
        newPet.Name,
        newPet.Status,
        newPet.Species,
        newPet.Age
    );
    pets.Add(newPet);

    return Results.CreatedAtRoute("AddPet", new {id = pet.ID}, pets);
});

app.Run();
