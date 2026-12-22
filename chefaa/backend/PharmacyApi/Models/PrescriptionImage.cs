namespace PharmacyApi.Models
{
    public class PrescriptionImage
    {
        public int PrescriptionImageId { get; set; }
        public int CustomerId { get; set; }
        public byte[] Data { get; set; } = [];
        public string ContentType { get; set; } = "";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
