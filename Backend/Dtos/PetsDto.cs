namespace Backend.Dtos;

public record PetsDto(
    int ID,
    int Shelter_ID,
    string Name,
    string Status,
    string Species,
    int Age
);