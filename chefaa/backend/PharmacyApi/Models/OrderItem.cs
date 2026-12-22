namespace PharmacyApi.Models;

public class OrderItem
{
    public int OrderItemId { get; set; }
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public string? SubstituteFor { get; set; }
    public int? PrescriptionImageId { get; set; }
    public PrescriptionImage? PrescriptionImage { get; set; }
}
