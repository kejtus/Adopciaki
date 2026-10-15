using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdatePetStatusDto(
    int Shelter_ID,
    string Status,
    [Range(1, 100)] int Age
);
