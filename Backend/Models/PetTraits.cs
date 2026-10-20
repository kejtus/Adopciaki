using System.ComponentModel.DataAnnotations;
using System.Security.Cryptography.X509Certificates;

namespace Backend.Models;

public class PetTraits
{
    public int PetTraitsId { get; set; }

    public int PetId { get; set; }
    public Pet Pet { get; set; } = null!;

    public int TraitId { get; set; }
    public Trait Trait { get; set; } = null!;
}