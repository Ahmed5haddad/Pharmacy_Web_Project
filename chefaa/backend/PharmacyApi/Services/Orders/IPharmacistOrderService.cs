namespace PharmacyApi.Services;

/// <summary>Pharmacist "Manage Orders" operations.</summary>
public interface IPharmacistOrderService
{
    Task<PagedResult<OrderDetailDto>> GetOrdersAsync(AdminOrderQuery query, CancellationToken ct = default);
    /// <summary>Pending orders containing prescription-only products, oldest first.</summary>
    Task<PagedResult<OrderDetailDto>> GetPrescriptionQueueAsync(int page, int pageSize, CancellationToken ct = default);
    Task<OrderDetailDto> GetOrderAsync(int orderId, CancellationToken ct = default);

    Task<OrderDetailDto> ApproveAsync(int orderId, int pharmacistId, CancellationToken ct = default);
    Task<OrderDetailDto> RejectAsync(int orderId, int pharmacistId, string reason, CancellationToken ct = default);
    Task<OrderDetailDto> DispatchAsync(int orderId, int pharmacistId, CancellationToken ct = default);
    Task<OrderDetailDto> MarkDeliveredAsync(int orderId, int pharmacistId, CancellationToken ct = default);
}
