namespace PharmacyApi.Services;

public class ProductService(AppDbContext db) : IProductService
{
    private const int LowStockThreshold = 10;

    public async Task<PagedResult<ProductDto>> SearchAsync(ProductQuery q)
    {
        var query = db.Products.AsNoTracking().Include(p => p.Category).AsQueryable();

        if (q.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == q.CategoryId.Value);

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var term = $"%{q.Search.Trim()}%";
            query = query.Where(p => EF.Functions.Like(p.Name, term) || EF.Functions.Like(p.ActiveIngredient, term));
        }

        if (q.InStockOnly == true)
            query = query.Where(p => p.StockQuantity > 0);

        query = (q.SortBy?.ToLowerInvariant(), q.Desc) switch
        {
            ("price", false) => query.OrderBy(p => p.Price),
            ("price", true) => query.OrderByDescending(p => p.Price),
            ("stock", false) => query.OrderBy(p => p.StockQuantity),
            ("stock", true) => query.OrderByDescending(p => p.StockQuantity),
            (_, true) => query.OrderByDescending(p => p.Name),
            _ => query.OrderBy(p => p.Name)
        };

        var total = await query.CountAsync();
        var items = await query.Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToListAsync();
        return new PagedResult<ProductDto>(items.Select(ToDto).ToList(), q.Page, q.PageSize, total);
    }

    public async Task<ProductDto> GetAsync(int id) => ToDto(await FindWithCategory(id, track: false));

    /// <summary>Bonus: other products with the same active ingredient, in-stock and cheapest first.</summary>
    public async Task<List<ProductDto>> GetAlternativesAsync(int id)
    {
        var p = await FindWithCategory(id, track: false);
        var ingredient = p.ActiveIngredient.ToLower();
        var list = await db.Products.AsNoTracking().Include(x => x.Category)
            .Where(x => x.ProductId != id && x.ActiveIngredient.ToLower() == ingredient)
            .OrderByDescending(x => x.StockQuantity > 0).ThenBy(x => x.Price)
            .ToListAsync();
        return list.Select(ToDto).ToList();
    }

    public async Task<List<ProductDto>> GetLowStockAsync()
    {
        var list = await db.Products.AsNoTracking().Include(p => p.Category)
            .Where(p => p.StockQuantity <= LowStockThreshold)
            .OrderBy(p => p.StockQuantity).ThenBy(p => p.Name)
            .ToListAsync();
        return list.Select(ToDto).ToList();
    }

    public async Task<ProductDto> CreateAsync(ProductRequest req)
    {
        await EnsureCategory(req.CategoryId);
        var p = new Product();
        Apply(p, req);
        db.Products.Add(p);
        await db.SaveChangesAsync();
        return await GetAsync(p.ProductId);
    }

    public async Task<ProductDto> UpdateAsync(int id, ProductRequest req)
    {
        var p = await db.Products.FindAsync(id) ?? throw AppException.NotFound("Product not found.");
        await EnsureCategory(req.CategoryId);
        var currentStock = p.StockQuantity;
        Apply(p, req);
        p.StockQuantity = currentStock;   // stock changes only through AdjustStockAsync
        await db.SaveChangesAsync();
        return await GetAsync(id);
    }

    public async Task<ProductDto> AdjustStockAsync(int id, int delta)
    {
        var p = await db.Products.FindAsync(id) ?? throw AppException.NotFound("Product not found.");
        if (p.StockQuantity + delta < 0)
            throw AppException.BadRequest("Stock cannot go below zero.");
        p.StockQuantity += delta;
        await db.SaveChangesAsync();
        return await GetAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var p = await db.Products.FindAsync(id) ?? throw AppException.NotFound("Product not found.");
        if (await db.OrderItems.AnyAsync(i => i.ProductId == id))
            throw AppException.Conflict("Product appears in existing orders and cannot be deleted. Set stock to 0 instead.");
        db.Products.Remove(p);
        await db.SaveChangesAsync();
    }

    private async Task EnsureCategory(int id)
    {
        if (!await db.Categories.AnyAsync(c => c.CategoryId == id))
            throw AppException.BadRequest("Category does not exist.");
    }

    private async Task<Product> FindWithCategory(int id, bool track)
    {
        var q = db.Products.Include(p => p.Category).AsQueryable();
        if (!track) q = q.AsNoTracking();
        return await q.FirstOrDefaultAsync(p => p.ProductId == id) ?? throw AppException.NotFound("Product not found.");
    }

    private static void Apply(Product p, ProductRequest r)
    {
        p.CategoryId = r.CategoryId;
        p.Name = r.Name.Trim();
        p.ActiveIngredient = r.ActiveIngredient.Trim();
        p.Price = r.Price;
        p.StockQuantity = r.StockQuantity;
        p.ImageUrl = r.ImageUrl;
    }

    private static ProductDto ToDto(Product p) => new(
        p.ProductId, p.CategoryId, p.Category.Name, p.Category.RequiresPrescription,
        p.Name, p.ActiveIngredient, p.Price, p.StockQuantity,
        p.StockQuantity == 0 ? "OutOfStock" : p.StockQuantity <= LowStockThreshold ? "LowStock" : "InStock",
        p.ImageUrl);
}
