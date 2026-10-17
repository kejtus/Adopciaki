using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record AddSpeciesDTO (
    [Required][StringLength(50)] string SpeciesName
);