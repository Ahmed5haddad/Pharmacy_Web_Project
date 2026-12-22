using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace PharmacyApi.Controllers;

/// <summary>Checkout (the cart lives client-side). History and cancel are in MyOrdersController.</summary>
[ApiController, Route("api/orders"), Authorize(Roles = Roles.Customer)]
public class OrdersController(IOrderService svc) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<OrderDetailDto>> Checkout(CreateOrderRequest req)
    {
        var o = await svc.CreateAsync(User.GetUserId(), req);
        return Created($"/api/orders/my/{o.OrderId}", o);
    }
}
