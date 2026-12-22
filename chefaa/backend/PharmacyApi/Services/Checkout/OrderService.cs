namespace PharmacyApi.Services;

public class OrderService(AppDbContext db) : IOrderService
{
    public async Task<OrderDetailDto> CreateAsync(int customerId, CreateOrderRequest req)
    {
        if (req.Items.Any(i => i is null))
            throw AppException.BadRequest("Order lines cannot be empty.");

        // merge duplicate lines
        var lines = req.Items.GroupBy(i => i.ProductId)
            .Select(g => new {
                ProductId = g.Key,
                Quantity = g.Sum(x => x.Quantity),
                SubstituteFor = g.Select(x => x.SubstituteFor).FirstOrDefault(s => s != null),
                PrescriptionImageId = g.Where(x => x.SubstituteFor != null)
    .Select(x => x.PrescriptionImageId).FirstOrDefault(x => x != null)
            }).ToList();
        var ids = lines.Select(l => l.ProductId).ToList();

        var imageIds = lines.Where(l => l.PrescriptionImageId != null)
    .Select(l => l.PrescriptionImageId!.Value).Distinct().ToList();
        if (imageIds.Count > 0 && await db.PrescriptionImages
                .CountAsync(i => imageIds.Contains(i.PrescriptionImageId) && i.CustomerId == customerId) != imageIds.Count)
            throw AppException.BadRequest("Prescription image not found. Remove the suggested medicine and upload the prescription again.");
        await using var tx = await db.Database.BeginTransactionAsync();

        var products = await db.Products.Include(p => p.Category)
            .Where(p => ids.Contains(p.ProductId)).ToDictionaryAsync(p => p.ProductId);

        var order = new Order
        {
            CustomerId = customerId,
            DeliveryAddress = req.DeliveryAddress.Trim(),
            PrescriptionNote = req.PrescriptionNote?.Trim(),
            Status = OrderStatus.PendingApproval
        };

        foreach (var l in lines)
        {
            if (!products.TryGetValue(l.ProductId, out var p))
                throw AppException.BadRequest($"Product {l.ProductId} does not exist.");
            if (p.StockQuantity < l.Quantity)
                throw AppException.BadRequest($"Insufficient stock for '{p.Name}' (available: {p.StockQuantity}).");

            p.StockQuantity -= l.Quantity;   // reserve stock
            order.Items.Add(new OrderItem { ProductId = p.ProductId, Quantity = l.Quantity, UnitPrice = p.Price, SubstituteFor = l.SubstituteFor, PrescriptionImageId = l.PrescriptionImageId });
        }

        var needsRx = lines.Any(l => products[l.ProductId].Category.RequiresPrescription);
        if (needsRx && string.IsNullOrWhiteSpace(order.PrescriptionNote))
            throw AppException.BadRequest("A prescription reference/note is required for orders containing restricted drugs.");

        order.TotalPrice = order.Items.Sum(i => i.Quantity * i.UnitPrice);
        db.Orders.Add(order);
        await db.SaveChangesAsync();
        await tx.CommitAsync();

        var saved = await db.Orders.AsNoTracking().WithDetails().FirstAsync(o => o.OrderId == order.OrderId);
        return OrderMapper.ToDetail(saved);
    }
}
