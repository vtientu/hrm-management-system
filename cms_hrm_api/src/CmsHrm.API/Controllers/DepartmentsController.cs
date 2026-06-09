using CmsHrm.Application.Features.Departments.Commands;
using CmsHrm.Application.Features.Departments.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsHrm.API.Controllers;

[ApiController]
[Route("api/departments")]
[Authorize]
public class DepartmentsController(IMediator mediator) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search = null, CancellationToken ct = default)
    {
        var result = await mediator.Send(new GetDepartmentsQuery(search), ct);
        return Ok(result.Data);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new GetDepartmentByIdQuery(id), ct);
        return result.Succeeded ? Ok(result.Data) : NotFound(new { result.Error });
    }

    [HttpPost]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? CreatedAtAction(nameof(GetById), new { id = result.Data }, new { id = result.Data }) : BadRequest(new { result.Error });
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDepartmentCommand command, CancellationToken ct)
    {
        if (id != command.Id) return BadRequest(new { Error = "ID không khớp." });
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? NoContent() : BadRequest(new { result.Error });
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new DeleteDepartmentCommand(id), ct);
        return result.Succeeded ? NoContent() : BadRequest(new { result.Error });
    }
}
