namespace PharmacyApi.Dtos;

// ---------- Categories ----------
public record CategoryDto(int CategoryId, string Name, string? Description, bool RequiresPrescription, int ProductCount);
public class CategoryRequest
{
    [Required, StringLength(100)] public string Name { get; set; } = "";
    [StringLength(500)] public string? Description { get; set; }
    public bool RequiresPrescription { get; set; }
}

// ---------- Products ----------
public record ProductDto(int ProductId, int CategoryId, string CategoryName, bool RequiresPrescription,
    string Name, string ActiveIngredient, decimal Price, int StockQuantity, string StockStatus, string? ImageUrl);

public class ProductRequest
{
    [Required] public int CategoryId { get; set; }
    [Required, StringLength(200)] public string Name { get; set; } = "";
    [Required, StringLength(200)] public string ActiveIngredient { get; set; } = "";
    [Range(0.01, 1000000)] public decimal Price { get; set; }
    [Range(0, int.MaxValue)] public int StockQuantity { get; set; }
    [StringLength(500)] public string? ImageUrl { get; set; }
}
public class StockAdjustRequest
{
    /// <summary>Positive to add stock, negative to remove. Result cannot go below zero.</summary>
    [Required] public int Delta { get; set; }
}
public class ProductQuery : PageQuery
{
    public int? CategoryId { get; set; }
    /// <summary>Matches trade name OR active ingredient.</summary>
    public string? Search { get; set; }
    public bool? InStockOnly { get; set; }
    /// <summary>name | price | stock</summary>
    public string? SortBy { get; set; }
    public bool Desc { get; set; }
}
