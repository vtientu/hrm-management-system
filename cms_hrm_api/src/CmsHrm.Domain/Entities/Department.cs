using CmsHrm.Domain.Common;

namespace CmsHrm.Domain.Entities;

public class Department : BaseAuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Code { get; set; }

    public ICollection<Employee> Employees { get; set; } = [];
    public ICollection<Position> Positions { get; set; } = [];
}
