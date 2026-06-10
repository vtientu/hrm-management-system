using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using CmsHrm.Domain.Entities;
using CmsHrm.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Employees.Commands;

public record CreateEmployeeCommand(
    string EmployeeCode, string FirstName, string LastName,
    string Email, string? PhoneNumber, DateTime DateOfBirth,
    Gender Gender, string? Address, DateTime HireDate,
    Guid DepartmentId, Guid? PositionId) : IRequest<Result<Guid>>;

public class CreateEmployeeCommandValidator : AbstractValidator<CreateEmployeeCommand>
{
    public CreateEmployeeCommandValidator()
    {
        RuleFor(x => x.EmployeeCode).NotEmpty().MaximumLength(20);
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.DateOfBirth).LessThan(DateTime.Today.AddYears(-16));
        RuleFor(x => x.HireDate).LessThanOrEqualTo(DateTime.Today);
        RuleFor(x => x.DepartmentId).NotEmpty();
    }
}

public class CreateEmployeeCommandHandler(IAppDbContext db)
    : IRequestHandler<CreateEmployeeCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var codeExists = await db.Employees.AnyAsync(e => e.EmployeeCode == request.EmployeeCode && !e.IsDeleted, cancellationToken);
        if (codeExists)
            return Result<Guid>.Failure("Mã nhân viên đã tồn tại.");

        var emailExists = await db.Employees.AnyAsync(e => e.Email == request.Email && !e.IsDeleted, cancellationToken);
        if (emailExists)
            return Result<Guid>.Failure("Email đã được sử dụng.");

        var deptExists = await db.Departments.AnyAsync(d => d.Id == request.DepartmentId && !d.IsDeleted, cancellationToken);
        if (!deptExists)
            return Result<Guid>.Failure("Phòng ban không tồn tại.");

        var employee = new Employee
        {
            EmployeeCode = request.EmployeeCode,
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email,
            PhoneNumber = request.PhoneNumber,
            // JSON date strings come in as DateTimeKind.Unspecified; Npgsql requires UTC for timestamptz columns
            DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc),
            Gender = request.Gender,
            Address = request.Address,
            HireDate = DateTime.SpecifyKind(request.HireDate, DateTimeKind.Utc),
            DepartmentId = request.DepartmentId,
            PositionId = request.PositionId,
        };

        db.Employees.Add(employee);
        await db.SaveChangesAsync(cancellationToken);
        return Result<Guid>.Success(employee.Id);
    }
}
