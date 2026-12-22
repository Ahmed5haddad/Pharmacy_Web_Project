using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PharmacyApi.Controllers;

/// <summary>"Download receipt" button. Customers: own orders only. Admins: any order.</summary>
[ApiController]
[Authorize]
[Route("api/orders/{orderId:int}/receipt")]
public class ReceiptsController : ControllerBase
{
    private readonly IReceiptService _receipts;
    public ReceiptsController(IReceiptService receipts) => _receipts = receipts;

    [HttpGet]
    [Produces("application/pdf")]
    public async Task<IActionResult> Download(int orderId, CancellationToken ct)
    {
        var (content, fileName) = await _receipts.GenerateAsync(
            User.GetUserId(), User.IsInRole(Roles.Admin), orderId, ct);
        return File(content, "application/pdf", fileName);
    }
}
