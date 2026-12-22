using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace PharmacyApi.Controllers;

[ApiController, Route("api/products")]
public class ProductsController(IProductService svc) : ControllerBase
{
    /// <summary>Public catalog: ?search=&amp;categoryId=&amp;inStockOnly=&amp;sortBy=name|price|stock&amp;desc=&amp;page=&amp;pageSize=</summary>
    [HttpGet]
    public async Task<PagedResult<ProductDto>> Search([FromQuery] ProductQuery q) => await svc.SearchAsync(q);

    [HttpGet("{id:int}")] public async Task<ProductDto> Get(int id) => await svc.GetAsync(id);

    /// <summary>Bonus: alternatives with the same active ingredient.</summary>
    [HttpGet("{id:int}/alternatives")]
    public async Task<List<ProductDto>> Alternatives(int id) => await svc.GetAlternativesAsync(id);

    [HttpGet("low-stock"), Authorize(Roles = Roles.Admin)]
    public async Task<List<ProductDto>> LowStock() => await svc.GetLowStockAsync();

    [HttpPost, Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<ProductDto>> Create(ProductRequest req)
    {
        var p = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = p.ProductId }, p);
    }

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<ProductDto> Update(int id, ProductRequest req) => await svc.UpdateAsync(id, req);

    [HttpPatch("{id:int}/stock"), Authorize(Roles = Roles.Admin)]
    public async Task<ProductDto> AdjustStock(int id, StockAdjustRequest req) => await svc.AdjustStockAsync(id, req.Delta);

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id) { await svc.DeleteAsync(id); return NoContent(); }
}
