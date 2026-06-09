using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using CmsHrm.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CmsHrm.Infrastructure.Services;

public class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public Guid? UserId
    {
        get
        {
            var value = User?.FindFirstValue(JwtRegisteredClaimNames.Sub);
            return value is null ? null : Guid.Parse(value);
        }
    }

    public string? Username => User?.FindFirstValue(ClaimTypes.Name);
    public string? Role => User?.FindFirstValue(ClaimTypes.Role);
    public bool IsAuthenticated => User?.Identity?.IsAuthenticated ?? false;
}
