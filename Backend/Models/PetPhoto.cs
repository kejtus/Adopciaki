namespace Backend.Models;

public class PetPhoto
{
    public int PetPhotoId { get; set; }
    public int PetId { get; set; }
    public int Slot { get; set; }
    public required byte[] Image { get; set; }
    public required string ContentType { get; set; }
}
