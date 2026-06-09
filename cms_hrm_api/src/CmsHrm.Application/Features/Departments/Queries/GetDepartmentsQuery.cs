using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Departments.Queries;

public record DepartmentDto(Guid Id, string Name, string? Code, string? Description, int EmployeeCount);

public record GetDepartmentsQuery(string? Search = null) : IRequest<Result<IEnumerable<DepartmentDto>>>;

public class GetDepartmentsQueryHandler(IAppDbContext db)
    : IRequestHandler<GetDepartmentsQuery, Result<IEnumerable<DepartmentDto>>>
{
    public async Task<Result<IEnumerable<DepartmentDto>>> Handle(GetDepartmentsQuery request, CancellationToken cancellationToken)
    {
        var query = db.Departments.Where(d => !d.IsDeleted).AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(d => d.Name.Contains(request.Search) || (d.Code != null && d.Code.Contains(request.Search)));

        var items = await query
            .OrderBy(d => d.Name)
            .Select(d => new DepartmentDto(
                d.Id, d.Name, d.Code, d.Description,
                d.Employees.Count(e => !e.IsDeleted)))
            .ToListAsync(cancellationToken);

        return Result<IEnumerable<DepartmentDto>>.Success(items);
    }
}
