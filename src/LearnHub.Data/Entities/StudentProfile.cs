using LearnHub.Data.Interfaces;

namespace LearnHub.Data.Entities;

public class StudentProfile : ITrackable
{
    public Guid UserId { get; set; }

    public string? University { get; set; }
    public string? Major { get; set; }
    public string? Bio { get; set; }
    public decimal? GPA { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public string? DeletedBy { get; set; }

    public User User { get; set; } = null!;
    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }
}
