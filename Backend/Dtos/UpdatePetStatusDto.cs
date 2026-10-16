using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdatePetStatusDto(
    int ShelterId,
    string Status,
    [Range(1, 100)] int Age
);
