using CmsHrm.Domain.Common;
using CmsHrm.Domain.Enums;

namespace CmsHrm.Domain.Entities;

public class Employee : BaseAuditableEntity
{
    public string EmployeeCode { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName => $"{LastName} {FirstName}".Trim();

    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public DateTime DateOfBirth { get; set; }
    public Gender Gender { get; set; }
    public string? Address { get; set; }
    public string? Avatar { get; set; }

    public DateTime HireDate { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;

    public Guid DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public Guid? PositionId { get; set; }
    public Position? Position { get; set; }

    public User? User { get; set; }
}
