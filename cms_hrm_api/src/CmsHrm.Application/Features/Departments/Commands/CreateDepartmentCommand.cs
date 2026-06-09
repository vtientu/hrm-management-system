using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using CmsHrm.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Departments.Commands;

public record CreateDepartmentCommand(string Name, string? Code, string? Description) : IRequest<Result<Guid>>;

public class CreateDepartmentCommandValidator : AbstractValidator<CreateDepartmentCommand>
{
    public CreateDepartmentCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Code).MaximumLength(20).When(x => x.Code is not null);
    }
}

public class CreateDepartmentCommandHandler(IAppDbContext db)
    : IRequestHandler<CreateDepartmentCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateDepartmentCommand request, CancellationToken cancellationToken)
    {
        var nameExists = await db.Departments.AnyAsync(d => d.Name == request.Name && !d.IsDeleted, cancellationToken);
        if (nameExists) return Result<Guid>.Failure("Tên phòng ban đã tồn tại.");

        if (!string.IsNullOrWhiteSpace(request.Code))
        {
            var codeExists = await db.Departments.AnyAsync(d => d.Code == request.Code && !d.IsDeleted, cancellationToken);
            if (codeExists) return Result<Guid>.Failure("Mã phòng ban đã tồn tại.");
        }

        var dept = new Department { Name = request.Name, Code = request.Code, Description = request.Description, CreatedAt = DateTime.UtcNow };
        db.Departments.Add(dept);
        await db.SaveChangesAsync(cancellationToken);
        return Result<Guid>.Success(dept.Id);
    }
}
