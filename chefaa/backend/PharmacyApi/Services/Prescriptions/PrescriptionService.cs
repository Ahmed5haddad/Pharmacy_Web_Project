using System.Text.Json;

namespace PharmacyApi.Services.Prescriptions
{
    public class PrescriptionService(HttpClient http, AppDbContext db, IConfiguration config) : IPrescriptionService
    {
        public async Task<List<PrescriptionLine>> ReadAsync(byte[] image, string mediaType)
        {
            var catalog = await db.Products
                .Select(p => new { p.ProductId, p.Name, p.ActiveIngredient }).ToListAsync();

            var prompt = "Read this prescription. For each clearly readable medicine return an object with: " +
             "requested (name and strength as written), activeIngredient (spelled as in the catalog if it is there), " +
             "productId (the catalog product with that exact brand and strength, otherwise null). " +
             "Never guess unreadable text. Reply with ONLY a JSON array.\n" +
             JsonSerializer.Serialize(catalog);

            var req = new HttpRequestMessage(HttpMethod.Post,
                "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
            req.Headers.Add("x-goog-api-key", config["Gemini:ApiKey"]);
            req.Content = JsonContent.Create(new
            {
                contents = new[] { new { parts = new object[] {
                new { inline_data = new { mime_type = mediaType, data = Convert.ToBase64String(image) } },
                new { text = prompt }
            }}},
                generationConfig = new { responseMimeType = "application/json" }
            });

            var res = await http.SendAsync(req);
            if (!res.IsSuccessStatusCode)
                throw new AppException((int)res.StatusCode == 429 ? 429 : 502,
                    "Could not read the prescription right now. Please try again later.");

            var json = await res.Content.ReadFromJsonAsync<JsonElement>();
            var text = json.GetProperty("candidates")[0].GetProperty("content")
                .GetProperty("parts")[0].GetProperty("text").GetString()!;

            return JsonSerializer.Deserialize<List<PrescriptionLine>>(text, JsonSerializerOptions.Web) ?? [];
        }
    }
}
