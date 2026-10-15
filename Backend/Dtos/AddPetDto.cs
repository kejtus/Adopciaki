using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record AddPetDto(
    [Required] int Pet_ID,
    [Required] int Shelter_ID,
    [Required][StringLength(50)] string Name,
    [Required] string Status,
    [Required] string Species,
    [Required][Range(1, 100)] int Age
);