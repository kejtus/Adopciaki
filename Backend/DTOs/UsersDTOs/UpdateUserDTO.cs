using System.ComponentModel.DataAnnotations;
using Backend.Models;

namespace Backend.Dtos;

public record UpdateUserDTO(
    string Name,
    string UserEmail,
    string UserNumber,
    UserAddress Address,
    UserRole Role,
    VerificationStatus VerificationStatus,
    string? OrganizationName,
    string? TaxId
);