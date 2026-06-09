using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Employees.Commands;

public record DeleteEmployeeCommand(Guid Id) : IRequest<Result>;

public class DeleteEmployeeCommandHandler(IAppDbContext db)
    : IRequestHandler<DeleteEmployeeCommand, Result>
{
    public async Task<Result> Handle(DeleteEmployeeCommand request, CancellationToken cancellationToken)
    {
        var employee = await db.Employees.FirstOrDefaultAsync(e => e.Id == request.Id && !e.IsDeleted, cancellationToken);
        if (employee is null) return Result.Failure("Không tìm thấy nhân viên.");

        employee.IsDeleted = true;
        employee.DeletedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
