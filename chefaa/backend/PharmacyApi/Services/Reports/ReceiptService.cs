using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace PharmacyApi.Services;

public class ReceiptService : IReceiptService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    static ReceiptService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
        QuestPDF.Drawing.FontManager.RegisterFontFromFile(@"C:\Windows\Fonts\arial.ttf");
    }
    public ReceiptService(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<(byte[] Content, string FileName)> GenerateAsync(
        int userId, bool isAdmin, int orderId, CancellationToken ct = default)
    {
        var order = await _db.Orders.AsNoTracking().WithDetails()
            .FirstOrDefaultAsync(o => o.OrderId == orderId && (isAdmin || o.CustomerId == userId), ct)
            ?? throw AppException.NotFound($"Order #{orderId} was not found.");

        if (order.Status is OrderStatus.PendingApproval or OrderStatus.Cancelled)
            throw AppException.Conflict(
                $"A receipt is only available once the order is confirmed. Order #{orderId} is {order.Status}.");

        var bytes = BuildPdf(order);
        return (bytes, $"receipt-{ReceiptNumber(order)}.pdf");
    }

    private static string ReceiptNumber(Order o) => $"RCP-{o.OrderId:D6}";

    private byte[] BuildPdf(Order order)
    {
        var pharmacyName = _config["Pharmacy:Name"] ?? "Online Pharmacy";
        var address = _config["Pharmacy:Address"] ?? "";
        var phone = _config["Pharmacy:Phone"] ?? "";
        var currency = _config["Pharmacy:Currency"] ?? "";
        string Money(decimal v) => $"{v:N2} {currency}".Trim();

        var grey = Colors.Grey.Darken1;

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(t => t.FontSize(10).FontFamily("Lato", "Arial"));


                page.Header().Row(row =>
                {
                    row.RelativeItem().Column(col =>
                    {
                        col.Item().Text(pharmacyName).FontSize(18).Bold();
                        col.Item().Text(address).FontColor(grey);
                        col.Item().Text(phone).FontColor(grey);
                    });
                    row.ConstantItem(180).AlignRight().Column(col =>
                    {
                        col.Item().Text("RECEIPT").FontSize(20).Bold();
                        col.Item().Text($"No: {ReceiptNumber(order)}");
                        col.Item().Text($"Order date: {order.CreatedAt:yyyy-MM-dd}");
                        if (order.DeliveredAt.HasValue)
                            col.Item().Text($"Delivered: {order.DeliveredAt:yyyy-MM-dd}");
                    });
                });

                page.Content().PaddingVertical(20).Column(col =>
                {
                    col.Spacing(14);

                    col.Item().Row(row =>
                    {
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Billed to").Bold();
                            c.Item().Text(order.Customer.FullName);
                            c.Item().Text(order.Customer.Email).FontColor(grey);
                            if (!string.IsNullOrWhiteSpace(order.Customer.PhoneNumber))
                                c.Item().Text(order.Customer.PhoneNumber!).FontColor(grey);
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Delivery address").Bold();
                            c.Item().Text(order.DeliveryAddress);
                            c.Item().Text($"Order #{order.OrderId}  -  {order.Status}").FontColor(grey);
                        });
                    });

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(c =>
                        {
                            c.RelativeColumn(5);
                            c.ConstantColumn(40);
                            c.RelativeColumn(2);
                            c.RelativeColumn(2);
                        });

                        table.Header(h =>
                        {
                            h.Cell().Element(HeaderCell).Text("Product");
                            h.Cell().Element(HeaderCell).AlignRight().Text("Qty");
                            h.Cell().Element(HeaderCell).AlignRight().Text("Unit price");
                            h.Cell().Element(HeaderCell).AlignRight().Text("Total");
                        });

                        foreach (var item in order.Items)
                        {
                            table.Cell().Element(BodyCell).Column(c =>
                            {
                                c.Item().Text(item.Product.Name);
                                c.Item().Text(item.Product.ActiveIngredient).FontSize(8).FontColor(grey);
                                if (item.Product.Category.RequiresPrescription)
                                    c.Item().Text("Prescription medicine").FontSize(8).FontColor(grey);
                            });
                            table.Cell().Element(BodyCell).AlignRight().Text(item.Quantity.ToString());
                            table.Cell().Element(BodyCell).AlignRight().Text(Money(item.UnitPrice));
                            table.Cell().Element(BodyCell).AlignRight().Text(Money(item.Quantity * item.UnitPrice));
                        }
                    });

                    col.Item().AlignRight().Text($"Total: {Money(order.TotalPrice)}").FontSize(14).Bold();

                    if (!string.IsNullOrWhiteSpace(order.PrescriptionNote))
                    {
                        col.Item().Column(c =>
                        {
                            c.Item().Text("Prescription reference").Bold();
                            c.Item().Text(order.PrescriptionNote!).FontColor(grey);
                        });
                    }
                });

                page.Footer().Column(col =>
                {
                    col.Item().AlignCenter().Text("Thank you for choosing us. Keep this receipt for your records.")
                        .FontSize(8).FontColor(grey);
                    col.Item().AlignCenter().Text(t =>
                    {
                        t.DefaultTextStyle(s => s.FontSize(8).FontColor(grey));
                        t.Span("Page ");
                        t.CurrentPageNumber();
                        t.Span(" of ");
                        t.TotalPages();
                    });
                });
            });
        }).GeneratePdf();

        static IContainer HeaderCell(IContainer c) =>
            c.Background(Colors.Grey.Lighten3).Padding(5).DefaultTextStyle(x => x.SemiBold());

        static IContainer BodyCell(IContainer c) =>
            c.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).PaddingVertical(5).PaddingHorizontal(5);
    }
}
