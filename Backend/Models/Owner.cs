namespace Backend.Models;

public class Owner
{
    public int OwnerId { get; set; }
    public required string OwnerName { get; set; }
    public required string OwnerPhoneNumber { get; set; }

    public required OwnerAddress Address { get; set; }
    public ICollection<Pet> ListedPets { get; set; } = [];
    public ICollection<Shelters> Shelters { get; set; } = [];
}

public class OwnerAddress
{
    public required string Street { get; set; }
    public required string City { get; set; }
    public required string PostalCode { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; } 
}