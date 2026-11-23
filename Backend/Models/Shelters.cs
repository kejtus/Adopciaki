namespace Backend.Models;

public class ShelterAddress
{
    public int ShelterAddressId { get; set; }
    public required string Street { get; set; }
    public required string City { get; set; }
    public required string PostalCode { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; } 
}

public class Shelters
{
    public int SheltersId { get; set; }

    public required string ShelterName { get; set; }
    public required ShelterAddress Address { get; set; }

    public byte[]? Logo { get; set; }
    public string? LogoContentType { get; set; }

    public int? UserId { get; set; }
    public User? User { get; set; }

    public ICollection<Pet> ShelterPets { get; set; } = [];

}