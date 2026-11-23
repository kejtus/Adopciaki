using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record AddUserDTO(
    string Name,
    string UserEmail,
    string UserNumber,
    UserAddress Address,
    UserRole Role,
    VerificationStatus VerificationStatus,
    string? OrganizationName,
    string? TaxId,
    RegisterShelterAddressDTO? ShelterAddress
);
public record RegisterShelterAddressDTO(
    string Street,
    string City,
    string PostalCode
);
