namespace Backend.Models;

public class PetReservation
{
    public int PetId { get; set; }
    public Pet Pet { get; set; } = null!;
    public int RequesterId { get; set; }
    public User Requester { get; set; } = null!;
    public DateTimeOffset CreatedAt { get; set; }
}
