using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PharmacyApi.Controllers;

/// <summary>Pharmacist "Manage Orders" page.</summary>
[ApiController]
[Authorize(Roles = Roles.Admin)]
[Route("api/admin/orders")]
public class AdminOrdersController : ControllerBase
{
    private readonly IPharmacistOrderService _orders;
    public AdminOrdersController(IPharmacistOrderService orders) => _orders = orders;

    /// <summary>All orders. Filters: status, requiresPrescription, search, from, to.</summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<OrderDetailDto>>> GetOrders([FromQuery] AdminOrderQuery query, CancellationToken ct) =>
        Ok(await _orders.GetOrdersAsync(query, ct));

    /// <summary>Pending prescription orders awaiting verification (oldest first).</summary>
    [HttpGet("prescription-queue")]
    public async Task<ActionResult<PagedResult<OrderDetailDto>>> GetPrescriptionQueue(
        [FromQuery, Range(1, int.MaxValue)] int page = 1,
        [FromQuery, Range(1, 100)] int pageSize = 10,
        CancellationToken ct = default) =>
        Ok(await _orders.GetPrescriptionQueueAsync(page, pageSize, ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDetailDto>> GetOrder(int id, CancellationToken ct) =>
        Ok(await _orders.GetOrderAsync(id, ct));

    /// <summary>PendingApproval -> Confirmed.</summary>
    [HttpPost("{id:int}/approve")]
    public async Task<ActionResult<OrderDetailDto>> Approve(int id, CancellationToken ct) =>
        Ok(await _orders.ApproveAsync(id, User.GetUserId(), ct));

    /// <summary>PendingApproval -> Cancelled (reason required, stock is returned).</summary>
    [HttpPost("{id:int}/reject")]
    public async Task<ActionResult<OrderDetailDto>> Reject(int id, [FromBody] RejectOrderRequest request, CancellationToken ct) =>
        Ok(await _orders.RejectAsync(id, User.GetUserId(), request.Reason, ct));

    /// <summary>Confirmed -> OutForDelivery.</summary>
    [HttpPost("{id:int}/dispatch")]
    public async Task<ActionResult<OrderDetailDto>> Dispatch(int id, CancellationToken ct) =>
        Ok(await _orders.DispatchAsync(id, User.GetUserId(), ct));

    /// <summary>OutForDelivery -> Delivered.</summary>
    [HttpPost("{id:int}/deliver")]
    public async Task<ActionResult<OrderDetailDto>> Deliver(int id, CancellationToken ct) =>
        Ok(await _orders.MarkDeliveredAsync(id, User.GetUserId(), ct));
    [HttpGet("{id:int}/prescription-images/{imageId:int}")]
    public async Task<IActionResult> GetPrescriptionImage(int id, int imageId, [FromServices] AppDbContext db, CancellationToken ct)
    {
        var image = await db.OrderItems
            .Where(i => i.OrderId == id && i.PrescriptionImageId == imageId)
            .Select(i => new { i.PrescriptionImage!.Data, i.PrescriptionImage.ContentType })
            .FirstOrDefaultAsync(ct)
            ?? throw AppException.NotFound("Prescription image was not found.");
        return File(image.Data, image.ContentType);
    }
}
