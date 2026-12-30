using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public enum petReservations
{
    Avaiable,
    Reserved,
    Adopted,
    Quarantine
}

public enum petStatus
{
    Healthy,
    Under_treatment,
    Special_needs,
    Recovering
}


public class Pet
{
    public int PetId { get; set; }

    public required string Name { get; set; }

    [MaxLength(2000)] public string? Description { get; set; }

    public int SpeciesId { get; set; }
    public required Species Species { get; set; }

    [Range(1, 100)] public int Age { get; set; }


    public petStatus petStatus { get; set; }
    public petReservations petReservation { get; set; }
    public bool IsUrgent { get; set; }
    

    public int? UserId { get; set; }
    public int? ShelterId { get; set; }
    public Shelters? Shelter { get; set; }
    public ICollection<PetTraits> PetTraits { get; set; } = [];
}