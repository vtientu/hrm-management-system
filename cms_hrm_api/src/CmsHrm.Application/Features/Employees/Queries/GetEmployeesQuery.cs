using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using CmsHrm.Application.Features.Employees.Dtos;
using CmsHrm.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Employees.Queries;

public record GetEmployeesQuery(
    int Page = 1, int PageSize = 20,
    string? Search = null,
    Guid? DepartmentId = null,
    EmployeeStatus? Status = null) : IRequest<PagedResult<EmployeeDto>>;

public class GetEmployeesQueryValidator : AbstractValidator<GetEmployeesQuery>
{
    public GetEmployeesQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThan(0);
        RuleFor(x => x.PageSize).InclusiveBetween(1, 100);
    }
}

public class GetEmployeesQueryHandler(IAppDbContext db)
    : IRequestHandler<GetEmployeesQuery, PagedResult<EmployeeDto>>
{
    public async Task<PagedResult<EmployeeDto>> Handle(GetEmployeesQuery request, CancellationToken cancellationToken)
    {
        var query = db.Employees
            .Include(e => e.Department)
            .Include(e => e.Position)
            .Where(e => !e.IsDeleted)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(e => e.FirstName.Contains(request.Search)
                                  || e.LastName.Contains(request.Search)
                                  || e.Email.Contains(request.Search)
                                  || e.EmployeeCode.Contains(request.Search));

        if (request.DepartmentId.HasValue)
            query = query.Where(e => e.DepartmentId == request.DepartmentId);

        if (request.Status.HasValue)
            query = query.Where(e => e.Status == request.Status);

        var total = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(e => e.LastName).ThenBy(e => e.FirstName)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(e => new EmployeeDto(
                e.Id, e.EmployeeCode, e.FullName, e.Email,
                e.PhoneNumber, e.Department.Name, e.Position != null ? e.Position.Title : null,
                e.Status, e.HireDate))
            .ToListAsync(cancellationToken);

        return new PagedResult<EmployeeDto>
        {
            Items = items,
            TotalCount = total,
            Page = request.Page,
            PageSize = request.PageSize
        };
    }
}
