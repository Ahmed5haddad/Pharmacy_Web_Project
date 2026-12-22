namespace PharmacyApi.Services;

public interface IProfileService
{
    Task<ProfileDto> GetAsync(int userId);
    Task<ProfileDto> UpdateAsync(int userId, UpdateProfileRequest req);
    Task ChangePasswordAsync(int userId, ChangePasswordRequest req);
}
