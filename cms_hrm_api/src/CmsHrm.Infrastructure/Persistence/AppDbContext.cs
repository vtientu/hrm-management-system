using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Domain.Entities;
using CmsHrm.Infrastructure.Persistence.Interceptors;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options, AuditInterceptor auditInterceptor)
    : DbContext(options), IAppDbContext
{
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Position> Positions => Set<Position>();

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.AddInterceptors(auditInterceptor);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
