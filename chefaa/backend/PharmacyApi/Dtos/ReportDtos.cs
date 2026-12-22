namespace PharmacyApi.Dtos;

public enum RevenueGrouping { Day, Month }

public class SalesSummaryDto
{
    public DateTime From { get; set; }
    public DateTime To { get; set; }

    /// <summary>Orders PLACED in the period, by status.</summary>
    public int TotalOrders { get; set; }
    public Dictionary<OrderStatus, int> OrdersByStatus { get; set; } = new();
    public int PrescriptionOrders { get; set; }
    public decimal CancellationRate { get; set; } // 0..1

    /// <summary>Revenue = TotalPrice of orders DELIVERED in the period.</summary>
    public decimal Revenue { get; set; }
    public int DeliveredOrders { get; set; }
    public int UnitsSold { get; set; }
    public decimal AverageOrderValue { get; set; }

    /// <summary>Current value of Confirmed + OutForDelivery orders (not yet revenue).</summary>
    public decimal PipelineValue { get; set; }
}

public class RevenuePointDto
{
    public string Period { get; set; } = string.Empty; // yyyy-MM-dd or yyyy-MM
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

public class TopProductDto
{
    public int ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string ActiveIngredient { get; set; } = string.Empty;
    public int UnitsSold { get; set; }
    public decimal Revenue { get; set; }
}

public class CategoryRevenueDto
{
    public int CategoryId { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool RequiresPrescription { get; set; }
    public int UnitsSold { get; set; }
    public decimal Revenue { get; set; }
}

public class DashboardDto
{
    public SalesSummaryDto Summary { get; set; } = new();
    public decimal RevenueToday { get; set; }
    public int PendingApprovalCount { get; set; }
    public int PendingPrescriptionCount { get; set; }
    public int OutForDeliveryCount { get; set; }
    public List<RevenuePointDto> RevenueByDay { get; set; } = new();
    public List<TopProductDto> TopProducts { get; set; } = new();
}
