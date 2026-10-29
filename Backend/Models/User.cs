namespace Backend.Models;

public enum UserRole
{
    User,
    PrivateOwner,
    ShelterOwner,
    SuperKasia
}

public enum VerificationStatus
{
    NotRequired,
    Pending,
    Verified,
    Rejected
}


public class User
{
    public string ClerkUserId { get; set; }
    public int UserId { get; set; }
    public required string Name { get; set; }
    public required string UserEmail { get; set; }
    public required string UserNumber { get; set; }
    public required UserAddress Address { get; set; }

    public UserRole Role { get; set; }
    public VerificationStatus VerificationStatus { get; set; }

    public string? OrganizationName { get; set; }
    public string? TaxId { get; set; }

    public ICollection<Pet> PetsForAdoption { get; set; } = [];
    public ICollection<Shelters> Shelters { get; set; } = [];
    public ICollection<AdoptionApplication> Applications { get; set; }
}

public class UserAddress
{
    public required string Street { get; set; }
    public required string City { get; set; }
    public required string PostalCode { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; } 
}