using CmsHrm.Application.Common.Models;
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
        return Ok(new ApiResponse<IEnumerable<DepartmentDto>>(result.Data ?? []));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new GetDepartmentByIdQuery(id), ct);
        return result.Succeeded
            ? Ok(new ApiResponse<DepartmentDetailDto>(result.Data!))
            : Problem(detail: result.Error, statusCode: 404, title: "Not Found");
    }

    [HttpPost]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded
            ? CreatedAtAction(nameof(GetById), new { id = result.Data }, new ApiResponse<object>(new { id = result.Data }))
            : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin,HrManager")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateDepartmentCommand command, CancellationToken ct)
    {
        if (id != command.Id) return Problem(detail: "ID không khớp.", statusCode: 400, title: "Bad Request");
        var result = await mediator.Send(command, ct);
        return result.Succeeded ? NoContent() : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var result = await mediator.Send(new DeleteDepartmentCommand(id), ct);
        return result.Succeeded ? NoContent() : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }
}
