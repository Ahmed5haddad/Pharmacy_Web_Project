namespace PharmacyApi.Models;

public class Order
{
    public int OrderId { get; set; }
    public int CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public string DeliveryAddress { get; set; } = "";
    public string? PrescriptionNote { get; set; }
    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.PendingApproval;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ConfirmedAt { get; set; }
    public DateTime? DispatchedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    /// <summary>Cancellation / rejection reason.</summary>
    public string? StatusNote { get; set; }
    public int? ReviewedByUserId { get; set; }
    public List<OrderItem> Items { get; set; } = new();
}
