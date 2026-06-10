using CmsHrm.Application.Common.Models;
using CmsHrm.Application.Features.Auth.Commands;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CmsHrm.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IMediator mediator) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded
            ? Ok(new ApiResponse<object>(result.Data!))
            : Problem(detail: result.Error, statusCode: 401, title: "Unauthorized");
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded
            ? Ok(new ApiResponse<object>(result.Data!))
            : Problem(detail: result.Error, statusCode: 401, title: "Unauthorized");
    }

    [HttpPost("users")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserCommand command, CancellationToken ct)
    {
        var result = await mediator.Send(command, ct);
        return result.Succeeded
            ? CreatedAtAction(null, new ApiResponse<object>(new { id = result.Data }))
            : Problem(detail: result.Error, statusCode: 400, title: "Bad Request");
    }
}
