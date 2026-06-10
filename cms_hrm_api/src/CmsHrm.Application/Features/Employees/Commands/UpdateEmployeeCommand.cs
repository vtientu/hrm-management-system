using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using CmsHrm.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Employees.Commands;

public record UpdateEmployeeCommand(
    Guid Id, string FirstName, string LastName,
    string Email, string? PhoneNumber, DateTime DateOfBirth,
    Gender Gender, string? Address, EmployeeStatus Status,
    Guid DepartmentId, Guid? PositionId) : IRequest<Result>;

public class UpdateEmployeeCommandValidator : AbstractValidator<UpdateEmployeeCommand>
{
    public UpdateEmployeeCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.LastName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.DateOfBirth).LessThan(DateTime.Today.AddYears(-16));
        RuleFor(x => x.DepartmentId).NotEmpty();
    }
}

public class UpdateEmployeeCommandHandler(IAppDbContext db)
    : IRequestHandler<UpdateEmployeeCommand, Result>
{
    public async Task<Result> Handle(UpdateEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.FirstOrDefaultAsync(e => e.Id == request.Id && !e.IsDeleted, cancellationToken);
        if (employee is null) return Result.Failure("Không tìm thấy nhân viên.");

        var emailTaken = await db.Employees.AnyAsync(e => e.Email == request.Email && e.Id != request.Id && !e.IsDeleted, cancellationToken);
        if (emailTaken) return Result.Failure("Email đã được sử dụng bởi nhân viên khác.");

        employee.FirstName = request.FirstName;
        employee.LastName = request.LastName;
        employee.Email = request.Email;
        employee.PhoneNumber = request.PhoneNumber;
        // JSON date strings come in as DateTimeKind.Unspecified; Npgsql requires UTC for timestamptz columns
        employee.DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc);
        employee.Gender = request.Gender;
        employee.Address = request.Address;
        employee.Status = request.Status;
        employee.DepartmentId = request.DepartmentId;
        employee.PositionId = request.PositionId;
        employee.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
