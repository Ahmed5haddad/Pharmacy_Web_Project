namespace PharmacyApi.Services;

public interface IProductService
{
    Task<PagedResult<ProductDto>> SearchAsync(ProductQuery q);
    Task<ProductDto> GetAsync(int id);
    Task<List<ProductDto>> GetAlternativesAsync(int id);
    Task<List<ProductDto>> GetLowStockAsync();
    Task<ProductDto> CreateAsync(ProductRequest req);
    Task<ProductDto> UpdateAsync(int id, ProductRequest req);
    Task<ProductDto> AdjustStockAsync(int id, int delta);
    Task DeleteAsync(int id);
}
