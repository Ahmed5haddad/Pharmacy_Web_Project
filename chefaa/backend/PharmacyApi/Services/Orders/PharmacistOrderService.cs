namespace PharmacyApi.Services;

public class PharmacistOrderService : IPharmacistOrderService
{
    private readonly AppDbContext _db;
    public PharmacistOrderService(AppDbContext db) => _db = db;

    public Task<PagedResult<OrderDetailDto>> GetOrdersAsync(AdminOrderQuery query, CancellationToken ct = default)
    {
        var q = _db.Orders.AsNoTracking().ApplyFilters(query);

        if (query.RequiresPrescription is bool rx)
            q = q.Where(o => o.Items.Any(i => i.Product.Category.RequiresPrescription) == rx);

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var s = query.Search.Trim();
            var isId = int.TryParse(s, out var id);
            q = q.Where(o => (isId && o.OrderId == id)
                          || o.Customer.FullName.Contains(s)
                          || o.Customer.Email.Contains(s));
        }

        return q.OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.OrderId)
            .ToDetailPageAsync(query.Page, query.PageSize, ct);
    }

    public Task<PagedResult<OrderDetailDto>> GetPrescriptionQueueAsync(int page, int pageSize, CancellationToken ct = default) =>
        _db.Orders.AsNoTracking()
            .Where(o => o.Status == OrderStatus.PendingApproval
                     && o.Items.Any(i => i.Product.Category.RequiresPrescription))
            .OrderBy(o => o.CreatedAt).ThenBy(o => o.OrderId)
            .ToDetailPageAsync(page, pageSize, ct);

    public async Task<OrderDetailDto> GetOrderAsync(int orderId, CancellationToken ct = default)
    {
        var order = await _db.Orders.AsNoTracking().WithDetails()
            .FirstOrDefaultAsync(o => o.OrderId == orderId, ct)
            ?? throw AppException.NotFound($"Order #{orderId} was not found.");
        return OrderMapper.ToDetail(order);
    }

    // PendingApproval -> Confirmed
    public async Task<OrderDetailDto> ApproveAsync(int orderId, int pharmacistId, CancellationToken ct = default)
    {
        var order = await LoadTrackedAsync(orderId, ct);
        OrderTransitions.Require(order, OrderStatus.PendingApproval, "approve");

        if (OrderMapper.RequiresPrescription(order) && string.IsNullOrWhiteSpace(order.PrescriptionNote))
            throw AppException.Unprocessable(
                $"Order #{orderId} contains prescription-only products but has no prescription reference. Reject it instead.");

        order.Status = OrderStatus.Confirmed;
        order.ConfirmedAt = DateTime.UtcNow;
        order.ReviewedByUserId = pharmacistId;

        await _db.SaveChangesAsync(ct);
        return OrderMapper.ToDetail(order);
    }

    // PendingApproval -> Cancelled (stock is returned)
    public async Task<OrderDetailDto> RejectAsync(int orderId, int pharmacistId, string reason, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw AppException.BadRequest("A rejection reason is required.");

        var order = await LoadTrackedAsync(orderId, ct);
        OrderTransitions.Require(order, OrderStatus.PendingApproval, "reject");

        OrderTransitions.Cancel(order, $"Rejected by pharmacist: {reason.Trim()}", pharmacistId);

        await _db.SaveChangesAsync(ct);
        return OrderMapper.ToDetail(order);
    }

    // Confirmed -> OutForDelivery
    public async Task<OrderDetailDto> DispatchAsync(int orderId, int pharmacistId, CancellationToken ct = default)
    {
        var order = await LoadTrackedAsync(orderId, ct);
        OrderTransitions.Require(order, OrderStatus.Confirmed, "dispatch");

        order.Status = OrderStatus.OutForDelivery;
        order.DispatchedAt = DateTime.UtcNow;
        order.ReviewedByUserId = pharmacistId;

        await _db.SaveChangesAsync(ct);
        return OrderMapper.ToDetail(order);
    }

    // OutForDelivery -> Delivered
    public async Task<OrderDetailDto> MarkDeliveredAsync(int orderId, int pharmacistId, CancellationToken ct = default)
    {
        var order = await LoadTrackedAsync(orderId, ct);
        OrderTransitions.Require(order, OrderStatus.OutForDelivery, "mark as delivered");

        order.Status = OrderStatus.Delivered;
        order.DeliveredAt = DateTime.UtcNow;
        order.ReviewedByUserId = pharmacistId;

        await _db.SaveChangesAsync(ct);
        return OrderMapper.ToDetail(order);
    }

    private async Task<Order> LoadTrackedAsync(int orderId, CancellationToken ct) =>
        await _db.Orders.WithDetails().FirstOrDefaultAsync(o => o.OrderId == orderId, ct)
        ?? throw AppException.NotFound($"Order #{orderId} was not found.");
}
