namespace Backend.Dtos;

public record AddPetDto(
    int Shelter_ID,
    string Name,
    string Status,
    string Species,
    int Age
);