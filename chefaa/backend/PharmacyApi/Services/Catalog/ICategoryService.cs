namespace PharmacyApi.Services;

public interface ICategoryService
{
    Task<List<CategoryDto>> GetAllAsync();
    Task<CategoryDto> GetAsync(int id);
    Task<CategoryDto> CreateAsync(CategoryRequest req);
    Task<CategoryDto> UpdateAsync(int id, CategoryRequest req);
    Task DeleteAsync(int id);
}
