using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PharmacyApi.Services.Prescriptions;
using PharmacyApi.Models;
namespace PharmacyApi.Controllers
{
    [ApiController, Route("api/prescriptions"), Authorize(Roles = Roles.Customer)] //must be login
    public class PrescriptionsController(IPrescriptionService reader, IProductService products, AppDbContext db) : ControllerBase
    {
        [HttpPost]
        public async Task<ActionResult<PrescriptionResultDto>> Read(IFormFile file)
        {
            if (file.ContentType is not ("image/jpeg" or "image/png") || file.Length > 5 * 1024 * 1024)
                throw AppException.BadRequest("Please upload a JPG or PNG image up to 5 MB.");

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);

            var bytes = stream.ToArray();
            var lines = await reader.ReadAsync(bytes, file.ContentType);
            var result = new List<PrescriptionItemDto>();

            foreach (var line in lines)
            {
                ProductDto? product = null;
                if (line.ProductId is int id)
                {
                    try { product = await products.GetAsync(id); }
                    catch (AppException e) when (e.StatusCode == 404) { } // unknown id
                }

                // available: return it as it is
                if (product is { StockQuantity: > 0 })
                {
                    result.Add(new(line.Requested, product, false));
                    continue;
                }

                // not available: look for the same active ingredient
                List<ProductDto> candidates = [];
                if (product != null)
                    candidates = await products.GetAlternativesAsync(product.ProductId);
                else if (!string.IsNullOrWhiteSpace(line.ActiveIngredient))
                {
                    var page = await products.SearchAsync(new ProductQuery
                    { Search = line.ActiveIngredient, InStockOnly = true, SortBy = "price", PageSize = 100 });
                    candidates = page.Items.Where(p =>
                        p.ActiveIngredient.Equals(line.ActiveIngredient, StringComparison.OrdinalIgnoreCase)).ToList();
                }

                var substitute = candidates.FirstOrDefault(p => p.StockQuantity > 0);
                result.Add(new(line.Requested, substitute, substitute != null));
            }
            int? imageId = null;
            if (result.Any(r => r.IsSubstitute))
            {
                var image = new PrescriptionImage
                { CustomerId = User.GetUserId(), Data = bytes, ContentType = file.ContentType };
                db.PrescriptionImages.Add(image);
                await db.SaveChangesAsync();
                imageId = image.PrescriptionImageId;
            }
            return new PrescriptionResultDto(imageId, result);
        }
    }

    public record PrescriptionItemDto(string Requested, ProductDto? Product, bool IsSubstitute);
    public record PrescriptionResultDto(int? PrescriptionImageId, List<PrescriptionItemDto> Items);
}