namespace PharmacyApi.Dtos;

// ---------- Auth / Profile ----------
public class RegisterRequest
{
    [Required, StringLength(150, MinimumLength = 2)] public string FullName { get; set; } = "";
    [Required, EmailAddress, StringLength(200)] public string Email { get; set; } = "";
    [Required, StringLength(100, MinimumLength = 6)] public string Password { get; set; } = "";
    [Phone, StringLength(30)] public string? PhoneNumber { get; set; }
}
public class LoginRequest
{
    [Required, EmailAddress] public string Email { get; set; } = "";
    [Required] public string Password { get; set; } = "";
}
public record AuthResponse(string Token, DateTime ExpiresAt, int UserId, string FullName, string Email, string Role);

public record ProfileDto(int UserId, string FullName, string Email, string? PhoneNumber, string Role, DateTime CreatedAt);
public class UpdateProfileRequest
{
    [Required, StringLength(150, MinimumLength = 2)] public string FullName { get; set; } = "";
    [Phone, StringLength(30)] public string? PhoneNumber { get; set; }
}
public class ChangePasswordRequest
{
    [Required] public string CurrentPassword { get; set; } = "";
    [Required, StringLength(100, MinimumLength = 6)] public string NewPassword { get; set; } = "";
}
