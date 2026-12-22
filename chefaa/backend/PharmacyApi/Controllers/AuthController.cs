using Microsoft.AspNetCore.Mvc;
namespace PharmacyApi.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest req) =>
        StatusCode(201, await auth.RegisterAsync(req));

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest req) => await auth.LoginAsync(req);
}
