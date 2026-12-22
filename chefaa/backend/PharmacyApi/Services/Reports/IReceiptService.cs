namespace PharmacyApi.Services;

public interface IReceiptService
{
    /// <summary>Customers can only get their own receipts; admins can get any.</summary>
    Task<(byte[] Content, string FileName)> GenerateAsync(int userId, bool isAdmin, int orderId, CancellationToken ct = default);
}
