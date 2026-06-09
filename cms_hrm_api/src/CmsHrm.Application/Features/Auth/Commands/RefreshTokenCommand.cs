using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Application.Common.Models;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CmsHrm.Application.Features.Auth.Commands;

public record RefreshTokenCommand(string AccessToken, string RefreshToken) : IRequest<Result<LoginResponse>>;

public class RefreshTokenCommandValidator : AbstractValidator<RefreshTokenCommand>
{
    public RefreshTokenCommandValidator()
    {
        RuleFor(x => x.AccessToken).NotEmpty();
        RuleFor(x => x.RefreshToken).NotEmpty();
    }
}

public class RefreshTokenCommandHandler(IAppDbContext db, ITokenService tokenService)
    : IRequestHandler<RefreshTokenCommand, Result<LoginResponse>>
{
    public async Task<Result<LoginResponse>> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        var userId = tokenService.GetUserIdFromExpiredToken(request.AccessToken);
        if (userId is null)
            return Result<LoginResponse>.Failure("Token không hợp lệ.");

        var storedToken = await db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == request.RefreshToken
                                       && rt.UserId == userId
                                       && !rt.IsRevoked
                                       && rt.ExpiresAt > DateTime.UtcNow, cancellationToken);

        if (storedToken is null)
            return Result<LoginResponse>.Failure("Refresh token không hợp lệ hoặc đã hết hạn.");

        storedToken.IsRevoked = true;

        var newAccessToken = tokenService.GenerateAccessToken(storedToken.User);
        var newRefreshTokenValue = tokenService.GenerateRefreshToken();

        db.RefreshTokens.Add(new Domain.Entities.RefreshToken
        {
            Token = newRefreshTokenValue,
            UserId = storedToken.UserId,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            CreatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync(cancellationToken);

        return Result<LoginResponse>.Success(new LoginResponse(
            newAccessToken, newRefreshTokenValue,
            storedToken.User.Username, storedToken.User.Role.ToString()));
    }
}
