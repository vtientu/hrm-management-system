using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Departments.Commands;

public record UpdateDepartmentCommand(Guid Id, string Name, string? Code, string? Description) : IRequest<Result>;

public class UpdateDepartmentCommandValidator : AbstractValidator<UpdateDepartmentCommand>
{
    public UpdateDepartmentCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Code).MaximumLength(20).When(x => x.Code is not null);
    }
}

public class UpdateDepartmentCommandHandler(IAppDbContext db)
    : IRequestHandler<UpdateDepartmentCommand, Result>
{
    public async Task<Result> Handle(UpdateDepartmentCommand request, CancellationToken cancellationToken)
    {
        var dept = await db.Departments.FirstOrDefaultAsync(d => d.Id == request.Id && !d.IsDeleted, cancellationToken);
        if (dept is null) return Result.Failure("Không tìm thấy phòng ban.");

        var nameTaken = await db.Departments.AnyAsync(d => d.Name == request.Name && d.Id != request.Id && !d.IsDeleted, cancellationToken);
        if (nameTaken) return Result.Failure("Tên phòng ban đã được sử dụng.");

        dept.Name = request.Name;
        dept.Code = request.Code;
        dept.Description = request.Description;
        dept.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
