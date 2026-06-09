using CmsHrm.Application.Features.Employees.Commands;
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
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new GetEmployeeByIdQuery(id), ct);
        return result.Succeeded ? Ok(result.Data) : NotFound(new { result.Error });
    }

    [HttpPost]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? CreatedAtAction(nameof(GetById), new { id = result.Data }, new { id = result.Data }) : BadRequest(new { result.Error });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateEmployeeCommand command, CancellationToken ct)
    {
        if (id != command.Id) return BadRequest(new { Error = "ID không khớp." });
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? NoContent() : BadRequest(new { result.Error });
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new DeleteEmployeeCommand(id), ct);
        return result.Succeeded ? NoContent() : BadRequest(new { result.Error });
    }
}
