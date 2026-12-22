using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace PharmacyApi.Controllers;

[ApiController, Route("api/categories")]
public class CategoriesController(ICategoryService svc) : ControllerBase
{
    [HttpGet] public async Task<List<CategoryDto>> GetAll() => await svc.GetAllAsync();

    [HttpGet("{id:int}")] public async Task<CategoryDto> Get(int id) => await svc.GetAsync(id);

    [HttpPost, Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<CategoryDto>> Create(CategoryRequest req)
    {
        var c = await svc.CreateAsync(req);
        return CreatedAtAction(nameof(Get), new { id = c.CategoryId }, c);
    }

    [HttpPut("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<CategoryDto> Update(int id, CategoryRequest req) => await svc.UpdateAsync(id, req);

    [HttpDelete("{id:int}"), Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id) { await svc.DeleteAsync(id); return NoContent(); }
}
