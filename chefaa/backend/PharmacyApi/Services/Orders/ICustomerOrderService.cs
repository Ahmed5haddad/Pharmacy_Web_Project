namespace PharmacyApi.Services;

/// <summary>Customer-facing "My Orders" operations.</summary>
public interface ICustomerOrderService
{
    Task<PagedResult<OrderDetailDto>> GetMyOrdersAsync(int customerId, OrderQuery query, CancellationToken ct = default);
    Task<OrderDetailDto> GetMyOrderAsync(int customerId, int orderId, CancellationToken ct = default);
    Task<OrderDetailDto> CancelMyOrderAsync(int customerId, int orderId, string? reason, CancellationToken ct = default);
}
