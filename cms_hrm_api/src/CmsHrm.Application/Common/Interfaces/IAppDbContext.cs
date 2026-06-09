using CmsHrm.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Employee> Employees { get; }
    DbSet<Department> Departments { get; }
    DbSet<Position> Positions { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
