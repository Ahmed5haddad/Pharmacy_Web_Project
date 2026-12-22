using System.Security.Claims;

namespace PharmacyApi.Common;

public static class ClaimsExtensions
{
    public static int GetUserId(this ClaimsPrincipal user) =>
        int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? throw AppException.Unauthorized("Invalid token."));
}
