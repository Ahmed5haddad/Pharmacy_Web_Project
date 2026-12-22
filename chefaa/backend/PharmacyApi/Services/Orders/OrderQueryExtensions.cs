
namespace PharmacyApi.Services;

public static class OrderQueryExtensions
{
    public static IQueryable<Order> ApplyFilters(this IQueryable<Order> q, OrderQuery f)
    {
        if (f.Status.HasValue)
        {
            var status = f.Status.Value;
            q = q.Where(o => o.Status == status);
        }
        if (f.From.HasValue)
        {
            var from = f.From.Value.Date;
            q = q.Where(o => o.CreatedAt >= from);
        }
        if (f.To.HasValue)
        {
            var toExclusive = f.To.Value.Date.AddDays(1);
            q = q.Where(o => o.CreatedAt < toExclusive);
        }
        return q;
    }

    public static IQueryable<Order> WithDetails(this IQueryable<Order> q) =>
        q.Include(o => o.Customer)
         .Include(o => o.Items).ThenInclude(i => i.Product).ThenInclude(p => p.Category);

    public static async Task<PagedResult<T>> ToPagedAsync<T>(
        this IQueryable<T> q, int page, int pageSize, CancellationToken ct = default)
    {
        var total = await q.CountAsync(ct);
        var items = await q.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
        return new PagedResult<T>(items, page, pageSize, total);
    }
}

public static class OrderPaging
{
    public static async Task<PagedResult<OrderDetailDto>> ToDetailPageAsync(
        this IQueryable<Order> q, int page, int pageSize, CancellationToken ct)
    {
        var result = await q.WithDetails().ToPagedAsync(page, pageSize, ct);
        return new PagedResult<OrderDetailDto>(result.Items.Select(OrderMapper.ToDetail).ToList(), page, pageSize, result.TotalCount);
    }
}

public static class OrderMapper
{

    /// <summary>Order must be loaded with <see cref="OrderQueryExtensions.WithDetails"/>.</summary>
    public static OrderDetailDto ToDetail(Order o) => new()
    {
        OrderId = o.OrderId,
        CustomerId = o.CustomerId,
        CustomerName = o.Customer.FullName,
        CustomerEmail = o.Customer.Email,
        CustomerPhone = o.Customer.PhoneNumber,
        DeliveryAddress = o.DeliveryAddress,
        PrescriptionNote = o.PrescriptionNote,
        RequiresPrescription = RequiresPrescription(o),
        TotalPrice = o.TotalPrice,
        Status = o.Status,
        CreatedAt = o.CreatedAt,
        ConfirmedAt = o.ConfirmedAt,
        DispatchedAt = o.DispatchedAt,
        DeliveredAt = o.DeliveredAt,
        CancelledAt = o.CancelledAt,
        StatusNote = o.StatusNote,
        CanCancel = o.Status == OrderStatus.PendingApproval,
        Items = o.Items.Select(i => new OrderItemDto
        {
            OrderItemId = i.OrderItemId,
            ProductId = i.ProductId,
            ProductName = i.Product.Name,
            ActiveIngredient = i.Product.ActiveIngredient,
            RequiresPrescription = i.Product.Category.RequiresPrescription,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice,
            LineTotal = i.Quantity * i.UnitPrice,
            RemainingStock = i.Product.StockQuantity,
            SubstituteFor = i.SubstituteFor,
            PrescriptionImageId = i.PrescriptionImageId
        }).ToList(),
        Tracking = BuildTracking(o)
    };

    public static bool RequiresPrescription(Order o) =>
        o.Items.Any(i => i.Product.Category.RequiresPrescription);

    public static List<TrackingStepDto> BuildTracking(Order o)
    {
        if (o.Status == OrderStatus.Cancelled)
        {
            return new()
            {
                new(OrderStatus.PendingApproval, "Order placed", o.CreatedAt, true, false),
                new(OrderStatus.Cancelled, "Order cancelled", o.CancelledAt, true, true)
            };
        }

        var flow = new (OrderStatus Step, string Label, DateTime? At)[]
        {
            (OrderStatus.PendingApproval, "Order placed - awaiting pharmacist approval", o.CreatedAt),
            (OrderStatus.Confirmed,       "Order confirmed",   o.ConfirmedAt),
            (OrderStatus.OutForDelivery,  "Out for delivery",  o.DispatchedAt),
            (OrderStatus.Delivered,       "Delivered",         o.DeliveredAt)
        };

        // enum order matches the flow order: 0..3
        var current = (int)o.Status;
        return flow.Select(f => new TrackingStepDto(
            f.Step, f.Label, f.At,
            IsCompleted: (int)f.Step <= current,
            IsCurrent: f.Step == o.Status)).ToList();
    }
}

/// <summary>State changes shared by the customer (cancel) and pharmacist (reject) flows.</summary>
internal static class OrderTransitions
{
    public static void Require(Order order, OrderStatus expected, string action)
    {
        if (order.Status != expected)
            throw Common.AppException.Conflict(
                $"Cannot {action} order #{order.OrderId}: it is {order.Status}, but must be {expected}.");
    }

    /// <summary>
    /// Marks the order Cancelled and gives the reserved stock back.
    /// ASSUMPTION: checkout deducts stock when the order is placed. SUPER IMPORTANT
    /// Order must be loaded with Items.Product.
    /// </summary>
    public static void Cancel(Order order, string note, int? reviewedBy = null)
    {
        foreach (var item in order.Items)
            item.Product.StockQuantity += item.Quantity;

        order.Status = OrderStatus.Cancelled;
        order.CancelledAt = DateTime.UtcNow;
        order.StatusNote = note;
        if (reviewedBy.HasValue) order.ReviewedByUserId = reviewedBy;
    }
}
