using CmsHrm.Domain.Common;

namespace CmsHrm.Domain.Entities;

public class Position : BaseAuditableEntity
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal? BaseSalary { get; set; }

    public Guid DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public ICollection<Employee> Employees { get; set; } = [];
}
