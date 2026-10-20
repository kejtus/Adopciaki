using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record AddPetDTO(
    [Required][StringLength(50)] string Name,
    [Required] int SpeciesId,
    [Required][Range(1, 100)] int Age,
    [Required] string Status,
    [Required] string Reservation,
    [Required] int ShelterId
);