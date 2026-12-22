namespace PharmacyApi.Services.Prescriptions
{
    public record PrescriptionLine(string Requested, string? ActiveIngredient, int? ProductId);
    public interface IPrescriptionService
    {
        Task<List<PrescriptionLine>> ReadAsync(byte[] image, string mediaType);
    }
}
