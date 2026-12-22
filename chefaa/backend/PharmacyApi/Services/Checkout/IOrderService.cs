namespace PharmacyApi.Services;

public interface IOrderService
{
    Task<OrderDetailDto> CreateAsync(int customerId, CreateOrderRequest req);
}
