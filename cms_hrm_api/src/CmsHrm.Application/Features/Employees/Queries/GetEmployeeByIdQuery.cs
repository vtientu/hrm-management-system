using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using CmsHrm.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Employees.Queries;

public record EmployeeDetailDto(
    Guid Id, string EmployeeCode, string FirstName, string LastName, string FullName,
    string Email, string? PhoneNumber, DateTime DateOfBirth, Gender Gender,
    string? Address, string? Avatar, DateTime HireDate, EmployeeStatus Status,
    Guid DepartmentId, string DepartmentName,
    Guid? PositionId, string? PositionTitle);

public record GetEmployeeByIdQuery(Guid Id) : IRequest<Result<EmployeeDetailDto>>;

public class GetEmployeeByIdQueryHandler(IAppDbContext db)
    : IRequestHandler<GetEmployeeByIdQuery, Result<EmployeeDetailDto>>
{
    public async Task<Result<EmployeeDetailDto>> Handle(GetEmployeeByIdQuery request, CancellationToken cancellationToken)
    {
        var employee = await db.Employees
            .Include(e => e.Department)
            .Include(e => e.Position)
            .Where(e => e.Id == request.Id && !e.IsDeleted)
            .Select(e => new EmployeeDetailDto(
                e.Id, e.EmployeeCode, e.FirstName, e.LastName, e.FullName,
                e.Email, e.PhoneNumber, e.DateOfBirth, e.Gender,
                e.Address, e.Avatar, e.HireDate, e.Status,
                e.DepartmentId, e.Department.Name,
                e.PositionId, e.Position != null ? e.Position.Title : null))
            .FirstOrDefaultAsync(cancellationToken);

        return employee is null
            ? Result<EmployeeDetailDto>.Failure("Không tìm thấy nhân viên.")
            : Result<EmployeeDetailDto>.Success(employee);
    }
}
