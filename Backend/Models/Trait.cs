using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public class Trait
{
    public int TraitId { get; set; }
    public required string TraitName { get; set; }
    public ICollection<PetTraits> PetTraits { get; set; } = [];
}