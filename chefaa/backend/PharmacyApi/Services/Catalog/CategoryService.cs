namespace PharmacyApi.Services;

public class CategoryService(AppDbContext db) : ICategoryService
{
    public Task<List<CategoryDto>> GetAllAsync() =>
        db.Categories.AsNoTracking().OrderBy(c => c.Name)
          .Select(c => new CategoryDto(c.CategoryId, c.Name, c.Description, c.RequiresPrescription, c.Products.Count))
          .ToListAsync();

    public async Task<CategoryDto> GetAsync(int id) =>
        await db.Categories.AsNoTracking().Where(c => c.CategoryId == id)
          .Select(c => new CategoryDto(c.CategoryId, c.Name, c.Description, c.RequiresPrescription, c.Products.Count))
          .FirstOrDefaultAsync() ?? throw AppException.NotFound("Category not found.");

    public async Task<CategoryDto> CreateAsync(CategoryRequest req)
    {
        var name = req.Name.Trim();
        if (await db.Categories.AnyAsync(c => c.Name == name))
            throw AppException.Conflict("A category with this name already exists.");
        var c = new Category { Name = name, Description = req.Description, RequiresPrescription = req.RequiresPrescription };
        db.Categories.Add(c);
        await db.SaveChangesAsync();
        return await GetAsync(c.CategoryId);
    }

    public async Task<CategoryDto> UpdateAsync(int id, CategoryRequest req)
    {
        var c = await db.Categories.FindAsync(id) ?? throw AppException.NotFound("Category not found.");
        var name = req.Name.Trim();
        if (await db.Categories.AnyAsync(x => x.Name == name && x.CategoryId != id))
            throw AppException.Conflict("A category with this name already exists.");
        c.Name = name;
        c.Description = req.Description;
        c.RequiresPrescription = req.RequiresPrescription;
        await db.SaveChangesAsync();
        return await GetAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var c = await db.Categories.FindAsync(id) ?? throw AppException.NotFound("Category not found.");
        if (await db.Products.AnyAsync(p => p.CategoryId == id))
            throw AppException.Conflict("Cannot delete a category that still has products.");
        db.Categories.Remove(c);
        await db.SaveChangesAsync();
    }
}
