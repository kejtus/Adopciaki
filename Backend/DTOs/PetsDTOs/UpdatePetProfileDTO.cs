using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos;

public record UpdatePetProfileDTO(
    [Required][StringLength(50)] string Name,
    int SpeciesId,
    [Range(1, 100)] int Age,
    string Status,
    [StringLength(2000)] string? Description,
    bool? IsUrgent = null
);
