using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PharmacyApi.Controllers;

/// <summary>Customer "My Orders" page.</summary>
[ApiController]
[Authorize(Roles = Roles.Customer)]
[Route("api/orders/my")]
public class MyOrdersController : ControllerBase
{
    private readonly ICustomerOrderService _orders;
    public MyOrdersController(ICustomerOrderService orders) => _orders = orders;

    /// <summary>Paged order history of the logged-in customer. Filters: status, from, to.</summary>
    [HttpGet]
    public async Task<ActionResult<PagedResult<OrderDetailDto>>> GetMyOrders([FromQuery] OrderQuery query, CancellationToken ct) =>
        Ok(await _orders.GetMyOrdersAsync(User.GetUserId(), query, ct));

    /// <summary>Order details including the delivery tracking timeline.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDetailDto>> GetMyOrder(int id, CancellationToken ct) =>
        Ok(await _orders.GetMyOrderAsync(User.GetUserId(), id, ct));

    /// <summary>Cancel an order that is still PendingApproval.</summary>
    [HttpPost("{id:int}/cancel")]
    public async Task<ActionResult<OrderDetailDto>> Cancel(int id, [FromBody] CancelOrderRequest? request, CancellationToken ct) =>
        Ok(await _orders.CancelMyOrderAsync(User.GetUserId(), id, request?.Reason, ct));
}
