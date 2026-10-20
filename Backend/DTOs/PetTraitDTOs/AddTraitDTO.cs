using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record AddTraitDTO(
    [Required][StringLength(100)] string TraitName
);