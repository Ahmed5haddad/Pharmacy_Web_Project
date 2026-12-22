namespace PharmacyApi.Services;

/// <summary>
/// Revenue is recognised when an order is DELIVERED (by DeliveredAt).
/// Money aggregation is done in memory over narrow projections: SQLite cannot
/// translate decimal aggregates reliably. When you move to SQL Server these can be
/// converted to server-side GroupBy/Sum queries.
/// </summary>
public class ReportService : IReportService
{
    private readonly AppDbContext _db;
    public ReportService(AppDbContext db) => _db = db;

    private IQueryable<Order> DeliveredIn(DateRange r) =>
        _db.Orders.AsNoTracking().Where(o => o.Status == OrderStatus.Delivered
                                          && o.DeliveredAt >= r.Start && o.DeliveredAt < r.EndExclusive);

    private IQueryable<OrderItem> DeliveredItemsIn(DateRange r) =>
        _db.OrderItems.AsNoTracking().Where(i => i.Order.Status == OrderStatus.Delivered
                                              && i.Order.DeliveredAt >= r.Start && i.Order.DeliveredAt < r.EndExclusive);

    public async Task<SalesSummaryDto> GetSummaryAsync(DateTime? from, DateTime? to, CancellationToken ct = default)
    {
        var r = DateRange.Resolve(from, to);

        var placed = _db.Orders.AsNoTracking().Where(o => o.CreatedAt >= r.Start && o.CreatedAt < r.EndExclusive);

        var statusCounts = await placed.GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() }).ToListAsync(ct);
        var byStatus = Enum.GetValues<OrderStatus>().ToDictionary(s => s, s => statusCounts.FirstOrDefault(x => x.Status == s)?.Count ?? 0);
        var totalOrders = byStatus.Values.Sum();

        var rxOrders = await placed.CountAsync(o => o.Items.Any(i => i.Product.Category.RequiresPrescription), ct);

        var delivered = await DeliveredIn(r)
            .Select(o => new { o.TotalPrice, Units = o.Items.Sum(i => i.Quantity) })
            .ToListAsync(ct);

        var revenue = delivered.Sum(d => d.TotalPrice);

        var pipeline = (await _db.Orders.AsNoTracking()
            .Where(o => o.Status == OrderStatus.Confirmed || o.Status == OrderStatus.OutForDelivery)
            .Select(o => o.TotalPrice).ToListAsync(ct)).Sum();

        return new SalesSummaryDto
        {
            From = r.Start,
            To = r.LastDay,
            TotalOrders = totalOrders,
            OrdersByStatus = byStatus,
            PrescriptionOrders = rxOrders,
            CancellationRate = totalOrders == 0 ? 0 : Math.Round((decimal)byStatus[OrderStatus.Cancelled] / totalOrders, 4),
            Revenue = revenue,
            DeliveredOrders = delivered.Count,
            UnitsSold = delivered.Sum(d => d.Units),
            AverageOrderValue = delivered.Count == 0 ? 0 : Math.Round(revenue / delivered.Count, 2),
            PipelineValue = pipeline
        };
    }

    public async Task<List<RevenuePointDto>> GetRevenueSeriesAsync(
        DateTime? from, DateTime? to, RevenueGrouping groupBy, CancellationToken ct = default)
    {
        var r = DateRange.Resolve(from, to);
        if (groupBy == RevenueGrouping.Day && (r.EndExclusive - r.Start).TotalDays > 366)
            throw AppException.BadRequest("Daily grouping supports a range of at most 366 days. Use groupBy=Month.");

        var rows = await DeliveredIn(r)
            .Select(o => new { At = o.DeliveredAt!.Value, o.TotalPrice })
            .ToListAsync(ct);

        var result = new List<RevenuePointDto>();

        if (groupBy == RevenueGrouping.Day)
        {
            var map = rows.GroupBy(x => x.At.Date)
                .ToDictionary(g => g.Key, g => (Revenue: g.Sum(x => x.TotalPrice), Count: g.Count()));

            for (var d = r.Start; d < r.EndExclusive; d = d.AddDays(1))
            {
                map.TryGetValue(d, out var v);
                result.Add(new RevenuePointDto { Period = d.ToString("yyyy-MM-dd"), Revenue = v.Revenue, OrderCount = v.Count });
            }
        }
        else
        {
            var map = rows.GroupBy(x => new DateTime(x.At.Year, x.At.Month, 1))
                .ToDictionary(g => g.Key, g => (Revenue: g.Sum(x => x.TotalPrice), Count: g.Count()));

            for (var m = new DateTime(r.Start.Year, r.Start.Month, 1); m < r.EndExclusive; m = m.AddMonths(1))
            {
                map.TryGetValue(m, out var v);
                result.Add(new RevenuePointDto { Period = m.ToString("yyyy-MM"), Revenue = v.Revenue, OrderCount = v.Count });
            }
        }

        return result;
    }

    public async Task<List<TopProductDto>> GetTopProductsAsync(DateTime? from, DateTime? to, int top, CancellationToken ct = default)
    {
        var r = DateRange.Resolve(from, to);

        var rows = await DeliveredItemsIn(r)
            .Select(i => new { i.ProductId, i.Product.Name, i.Product.ActiveIngredient, i.Quantity, i.UnitPrice })
            .ToListAsync(ct);

        return rows.GroupBy(x => new { x.ProductId, x.Name, x.ActiveIngredient })
            .Select(g => new TopProductDto
            {
                ProductId = g.Key.ProductId,
                Name = g.Key.Name,
                ActiveIngredient = g.Key.ActiveIngredient,
                UnitsSold = g.Sum(x => x.Quantity),
                Revenue = g.Sum(x => x.Quantity * x.UnitPrice)
            })
            .OrderByDescending(p => p.Revenue).ThenBy(p => p.Name)
            .Take(top)
            .ToList();
    }

    public async Task<List<CategoryRevenueDto>> GetRevenueByCategoryAsync(DateTime? from, DateTime? to, CancellationToken ct = default)
    {
        var r = DateRange.Resolve(from, to);

        var rows = await DeliveredItemsIn(r)
            .Select(i => new
            {
                i.Product.CategoryId,
                CategoryName = i.Product.Category.Name,
                i.Product.Category.RequiresPrescription,
                i.Quantity,
                i.UnitPrice
            })
            .ToListAsync(ct);

        return rows.GroupBy(x => new { x.CategoryId, x.CategoryName, x.RequiresPrescription })
            .Select(g => new CategoryRevenueDto
            {
                CategoryId = g.Key.CategoryId,
                Category = g.Key.CategoryName,
                RequiresPrescription = g.Key.RequiresPrescription,
                UnitsSold = g.Sum(x => x.Quantity),
                Revenue = g.Sum(x => x.Quantity * x.UnitPrice)
            })
            .OrderByDescending(c => c.Revenue)
            .ToList();
    }

    public async Task<DashboardDto> GetDashboardAsync(int days, CancellationToken ct = default)
    {
        var today = DateTime.UtcNow.Date;
        var from = today.AddDays(-(days - 1));

        // EF contexts are not thread-safe: run these one after another.
        var summary = await GetSummaryAsync(from, today, ct);
        var series = await GetRevenueSeriesAsync(from, today, RevenueGrouping.Day, ct);
        var top = await GetTopProductsAsync(from, today, 5, ct);

        var pending = await _db.Orders.AsNoTracking().CountAsync(o => o.Status == OrderStatus.PendingApproval, ct);
        var pendingRx = await _db.Orders.AsNoTracking().CountAsync(o => o.Status == OrderStatus.PendingApproval
                                && o.Items.Any(i => i.Product.Category.RequiresPrescription), ct);
        var outForDelivery = await _db.Orders.AsNoTracking().CountAsync(o => o.Status == OrderStatus.OutForDelivery, ct);

        return new DashboardDto
        {
            Summary = summary,
            RevenueByDay = series,
            TopProducts = top,
            RevenueToday = series.LastOrDefault()?.Revenue ?? 0,
            PendingApprovalCount = pending,
            PendingPrescriptionCount = pendingRx,
            OutForDeliveryCount = outForDelivery
        };
    }
}
