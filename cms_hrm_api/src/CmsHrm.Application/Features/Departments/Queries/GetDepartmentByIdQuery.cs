using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Departments.Queries;

public record DepartmentDetailDto(Guid Id, string Name, string? Code, string? Description, int EmployeeCount);

public record GetDepartmentByIdQuery(Guid Id) : IRequest<Result<DepartmentDetailDto>>;

public class GetDepartmentByIdQueryHandler(IAppDbContext db)
    : IRequestHandler<GetDepartmentByIdQuery, Result<DepartmentDetailDto>>
{
    public async Task<Result<DepartmentDetailDto>> Handle(GetDepartmentByIdQuery request, CancellationToken cancellationToken)
    {
        var dept = await db.Departments
            .Where(d => d.Id == request.Id && !d.IsDeleted)
            .Select(d => new DepartmentDetailDto(
                d.Id, d.Name, d.Code, d.Description,
                d.Employees.Count(e => !e.IsDeleted)))
            .FirstOrDefaultAsync(cancellationToken);

        return dept is null
            ? Result<DepartmentDetailDto>.Failure("Không tìm thấy phòng ban.")
            : Result<DepartmentDetailDto>.Success(dept);
    }
}
