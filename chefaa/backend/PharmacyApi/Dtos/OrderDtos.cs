using System.ComponentModel.DataAnnotations;

namespace PharmacyApi.Dtos;

public class OrderQuery
{
    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int PageSize { get; set; } = 10;
    public OrderStatus? Status { get; set; }
    /// <summary>Order creation date, inclusive.</summary>
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
}

public class AdminOrderQuery : OrderQuery
{
    /// <summary>true = only orders containing prescription-only products.</summary>
    public bool? RequiresPrescription { get; set; }
    /// <summary>Matches order id, customer name or customer email.</summary>
    public string? Search { get; set; }
}

public class OrderItemDto
{
    public int OrderItemId { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ActiveIngredient { get; set; } = string.Empty;
    public bool RequiresPrescription { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public int RemainingStock { get; set; }
    public string? SubstituteFor { get; set; }
    public int? PrescriptionImageId { get; set; }
}

public record TrackingStepDto(
    OrderStatus Step,
    string Label,
    DateTime? Timestamp,
    bool IsCompleted,
    bool IsCurrent);

public class OrderDetailDto
{
    public int OrderId { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string? CustomerPhone { get; set; }
    public string DeliveryAddress { get; set; } = string.Empty;
    public string? PrescriptionNote { get; set; }
    public bool RequiresPrescription { get; set; }
    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ConfirmedAt { get; set; }
    public DateTime? DispatchedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    public string? StatusNote { get; set; }
    /// <summary>True while the customer may still cancel (status = PendingApproval).</summary>
    public bool CanCancel { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();
    public List<TrackingStepDto> Tracking { get; set; } = new();
}

public class CancelOrderRequest
{
    [MaxLength(500)] public string? Reason { get; set; }
}

public class RejectOrderRequest
{
    [Required, MaxLength(500)] public string Reason { get; set; } = string.Empty;
}
