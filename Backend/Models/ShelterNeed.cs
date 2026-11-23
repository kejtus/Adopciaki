namespace Backend.Models;

public enum ShelterNeedCategory
{
    Food,
    Bedding,
    Hygiene,
    Accessories,
    Other
}

public class ShelterNeed
{
    public int ShelterNeedId { get; set; }
    public int ShelterId { get; set; }
    public Shelters Shelter { get; set; } = null!;
    public ShelterNeedCategory Category { get; set; }
    public required string Description { get; set; }
    public int? DonorId { get; set; }
}
