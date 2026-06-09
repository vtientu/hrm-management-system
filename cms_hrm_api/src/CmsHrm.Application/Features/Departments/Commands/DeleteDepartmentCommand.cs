using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Departments.Commands;

public record DeleteDepartmentCommand(Guid Id) : IRequest<Result>;

public class DeleteDepartmentCommandHandler(IAppDbContext db)
    : IRequestHandler<DeleteDepartmentCommand, Result>
{
    public async Task<Result> Handle(DeleteDepartmentCommand request, CancellationToken cancellationToken)
    {
        var dept = await db.Departments.FirstOrDefaultAsync(d => d.Id == request.Id && !d.IsDeleted, cancellationToken);
        if (dept is null) return Result.Failure("Không tìm thấy phòng ban.");

        var hasEmployees = await db.Employees.AnyAsync(e => e.DepartmentId == request.Id && !e.IsDeleted, cancellationToken);
        if (hasEmployees) return Result.Failure("Không thể xóa phòng ban còn nhân viên đang hoạt động.");

        dept.IsDeleted = true;
        dept.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
