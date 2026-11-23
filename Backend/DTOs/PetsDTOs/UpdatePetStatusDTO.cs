using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdatePetStatusDTO(
    int? ShelterId,
    string Status,
    [Range(1, 100)] int Age
);
