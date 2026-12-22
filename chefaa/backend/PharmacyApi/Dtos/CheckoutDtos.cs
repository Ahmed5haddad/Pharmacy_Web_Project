namespace PharmacyApi.Dtos;

public class OrderLineRequest
{
    [Required] public int ProductId { get; set; }
    [Range(1, 1000)] public int Quantity { get; set; }
    [StringLength(200)] public string? SubstituteFor { get; set; }
    public int? PrescriptionImageId { get; set; }
}
public class CreateOrderRequest
{
    [Required, StringLength(500, MinimumLength = 5)] public string DeliveryAddress { get; set; } = "";
    [StringLength(1000)] public string? PrescriptionNote { get; set; }
    [Required, MinLength(1)] public List<OrderLineRequest> Items { get; set; } = new();
}
