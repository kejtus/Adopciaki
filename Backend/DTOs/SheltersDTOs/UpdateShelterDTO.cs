using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record UpdateShelterDTO (
    [StringLength(50)] string ShelterName,
    ShelterAddress Address
);