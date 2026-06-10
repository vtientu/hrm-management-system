using CmsHrm.Application.Common.Models;
using CmsHrm.Application.Features.Employees.Commands;
using CmsHrm.Application.Features.Employees.Dtos;
using CmsHrm.Application.Features.Employees.Queries;
using CmsHrm.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsHrm.API.Controllers;

[ApiController]
[Route("api/employees")]
[Authorize]
public class EmployeesController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null, [FromQuery] Guid? departmentId = null,
        [FromQuery] EmployeeStatus? status = null, CancellationToken ct = default)
    {
        var result = await mediator.Send(new GetEmployeesQuery(page, pageSize, search, departmentId, status), ct);
        return Ok(new ApiPagedResponse<EmployeeDto>(
            result.Items,
            new PaginationMeta(result.Page, result.PageSize, result.TotalCount, result.TotalPages)
        ));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new GetEmployeeByIdQuery(id), ct);
        return result.Succeeded
            ? Ok(new ApiResponse<EmployeeDetailDto>(result.Data!))
            : Problem(detail: result.Error, statusCode: 404, title: "Not Found");
    }

    [HttpPost]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded
            ? CreatedAtAction(nameof(GetById), new { id = result.Data }, new ApiResponse<object>(new { id = result.Data }))
            : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEmployeeCommand command, CancellationToken ct)
    {
        if (id != command.Id) return Problem(detail: "ID không khớp.", statusCode: 400, title: "Bad Request");
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? NoContent() : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new DeleteEmployeeCommand(id), ct);
        return result.Succeeded ? NoContent() : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }
}
