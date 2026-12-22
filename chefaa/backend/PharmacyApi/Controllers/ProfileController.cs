using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace PharmacyApi.Controllers;

[ApiController, Route("api/profile"), Authorize]
public class ProfileController(IProfileService svc) : ControllerBase
{
    [HttpGet] public async Task<ProfileDto> Get() => await svc.GetAsync(User.GetUserId());

    [HttpPut] public async Task<ProfileDto> Update(UpdateProfileRequest req) => await svc.UpdateAsync(User.GetUserId(), req);

    [HttpPut("password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequest req)
    {
        await svc.ChangePasswordAsync(User.GetUserId(), req);
        return NoContent();
    }
}
