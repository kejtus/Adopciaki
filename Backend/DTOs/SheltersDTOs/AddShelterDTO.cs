using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record AddShelterDTO (
    [StringLength(50)] string ShelterName,
    ShelterAddress Address,
    int OwnerId
);