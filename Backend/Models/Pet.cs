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
    public int Id { get; set; }

    public required string Name { get; set; }

    public Shelters? Shelter { get; set; }
    public int ShelterID { get; set; }

    public petStatus petStatus { get; set; }
    public petReservations petReservation { get; set; }
    
}