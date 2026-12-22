namespace PharmacyApi.Services;

public class ProfileService(AppDbContext db) : IProfileService
{
    public async Task<ProfileDto> GetAsync(int userId) => ToDto(await Find(userId));

    public async Task<ProfileDto> UpdateAsync(int userId, UpdateProfileRequest req)
    {
        var u = await Find(userId);
        u.FullName = req.FullName.Trim();
        u.PhoneNumber = req.PhoneNumber;
        await db.SaveChangesAsync();
        return ToDto(u);
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordRequest req)
    {
        var u = await Find(userId);
        if (!BCrypt.Net.BCrypt.Verify(req.CurrentPassword, u.PasswordHash))
            throw AppException.BadRequest("Current password is incorrect.");
        u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        await db.SaveChangesAsync();
    }

    private async Task<User> Find(int id) =>
        await db.Users.FindAsync(id) ?? throw AppException.NotFound("User not found.");

    private static ProfileDto ToDto(User u) =>
        new(u.UserId, u.FullName, u.Email, u.PhoneNumber, u.Role.ToString(), u.CreatedAt);
}
