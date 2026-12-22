namespace PharmacyApi.Services;

public class CustomerOrderService : ICustomerOrderService
{
    private readonly AppDbContext _db;
    public CustomerOrderService(AppDbContext db) => _db = db;

    public Task<PagedResult<OrderDetailDto>> GetMyOrdersAsync(int customerId, OrderQuery query, CancellationToken ct = default) =>
        _db.Orders.AsNoTracking()
            .Where(o => o.CustomerId == customerId)
            .ApplyFilters(query)
            .OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.OrderId)
            .ToDetailPageAsync(query.Page, query.PageSize, ct);

    public async Task<OrderDetailDto> GetMyOrderAsync(int customerId, int orderId, CancellationToken ct = default)
    {
        var order = await _db.Orders.AsNoTracking().WithDetails()
            .FirstOrDefaultAsync(o => o.OrderId == orderId && o.CustomerId == customerId, ct)
            ?? throw AppException.NotFound($"Order #{orderId} was not found.");

        return OrderMapper.ToDetail(order);
    }

    public async Task<OrderDetailDto> CancelMyOrderAsync(int customerId, int orderId, string? reason, CancellationToken ct = default)
    {
        // Filtering by CustomerId means other customers' orders look like "not found".
        var order = await _db.Orders.WithDetails()
            .FirstOrDefaultAsync(o => o.OrderId == orderId && o.CustomerId == customerId, ct)
            ?? throw AppException.NotFound($"Order #{orderId} was not found.");

        OrderTransitions.Require(order, OrderStatus.PendingApproval, "cancel");

        var note = string.IsNullOrWhiteSpace(reason) ? "Cancelled by customer" : $"Cancelled by customer: {reason.Trim()}";
        OrderTransitions.Cancel(order, note);

        await _db.SaveChangesAsync(ct); // concurrency token on Status/Stock -> 409 if raced with a pharmacist
        return OrderMapper.ToDetail(order);
    }
}
