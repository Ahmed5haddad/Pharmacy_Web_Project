namespace PharmacyApi.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IConfiguration cfg)
    {
        var adminEmail = cfg["SeedAdmin:Email"]?.ToLowerInvariant();
        if (adminEmail is not null && !await db.Users.AnyAsync(u => u.Email == adminEmail))
        {
            db.Users.Add(new User
            {
                FullName = cfg["SeedAdmin:FullName"] ?? "Admin",
                Email = adminEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(cfg["SeedAdmin:Password"]),
                Role = UserRole.Admin
            });
        }

        if (!await db.Categories.AnyAsync())
        {
            var pain = new Category { Name = "Pain Relief", Description = "Analgesics and anti-inflammatories" };
            var abx = new Category { Name = "Antibiotics", Description = "Prescription antibiotics", RequiresPrescription = true };
            var vit = new Category { Name = "Vitamins & Supplements", Description = "Daily vitamins and minerals" };
            var skin = new Category { Name = "Skin Care", Description = "Dermatological products" };
            var cold = new Category { Name = "Cold & Flu", Description = "Cough, cold and flu remedies" };

            db.Products.AddRange(
                new Product { Category = pain, Name = "Panadol 500mg", ActiveIngredient = "Paracetamol", Price = 35, StockQuantity = 120 },
                new Product { Category = pain, Name = "Cetal 500mg", ActiveIngredient = "Paracetamol", Price = 22, StockQuantity = 80 },
                new Product { Category = pain, Name = "Abimol 500mg", ActiveIngredient = "Paracetamol", Price = 18, StockQuantity = 0 },
                new Product { Category = pain, Name = "Brufen 400mg", ActiveIngredient = "Ibuprofen", Price = 45, StockQuantity = 60 },
                new Product { Category = pain, Name = "Cataflam 50mg", ActiveIngredient = "Diclofenac", Price = 60, StockQuantity = 5 },
                new Product { Category = abx, Name = "Augmentin 1g", ActiveIngredient = "Amoxicillin + Clavulanic acid", Price = 140, StockQuantity = 40 },
                new Product { Category = abx, Name = "Hibiotic 1g", ActiveIngredient = "Amoxicillin + Clavulanic acid", Price = 110, StockQuantity = 25 },
                new Product { Category = abx, Name = "Zithromax 500mg", ActiveIngredient = "Azithromycin", Price = 170, StockQuantity = 30 },
                new Product { Category = vit, Name = "Vitamin C 1000mg", ActiveIngredient = "Ascorbic acid", Price = 75, StockQuantity = 200 },
                new Product { Category = vit, Name = "Vitamin D3 5000 IU", ActiveIngredient = "Cholecalciferol", Price = 95, StockQuantity = 90 },
                new Product { Category = skin, Name = "Cetaphil Moisturizing Cream", ActiveIngredient = "Glycerin", Price = 210, StockQuantity = 35 },
                new Product { Category = cold, Name = "Comtrex", ActiveIngredient = "Paracetamol + Chlorpheniramine", Price = 40, StockQuantity = 70 });
        }
        await db.SaveChangesAsync();
    }
}
