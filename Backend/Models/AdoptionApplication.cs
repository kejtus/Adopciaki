namespace Backend.Models;

public enum HasChildren
{
    HasChildren,
    HasNoChildren,
    PlansOnHavingChildren
}

public enum Place
{
    House,
    Flat
}

public enum HasPets
{
    HasPets,
    HasNoPets,
    PlansOnHavingOtherPets
}

public enum HasExperience
{
    HasExperience,
    NoExperience
}

public enum ApplicationStatus
{
    Draft,
    Submitted,
    UnderReview,
    InterviewScheduled,
    Approved,
    Rejected,
}

public class AdoptionApplication
{
    public int AdoptionApplicationId { get; set; }
    public HasChildren HasChildren { get; set; }
    public Place Place { get; set; }
    public HasPets HasPets { get; set; }
    public HasExperience HasExperience { get; set; }
    public string Comment { get; set; }
    public ApplicationStatus ApplicationStatus{ get; set; }

}