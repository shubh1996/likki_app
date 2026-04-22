using LikkiAPI.Data;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Models;

namespace LikkiAPI;

public static class DbInitializer
{
    public static void Initialize(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var logger = serviceProvider.GetRequiredService<ILogger<Program>>();

        try
        {
            logger.LogInformation("Starting database initialization...");
            
            // Check if tables exist by trying to query the database
            bool tablesExist = CheckTablesExist(context, logger);

            if (!tablesExist)
            {
                logger.LogInformation("Tables not found - creating via EnsureCreated()...");
                try
                {
                    context.Database.EnsureCreated();
                    logger.LogInformation("✓ Schema created via EnsureCreated()");
                    
                    // Verify tables were actually created
                    if (!CheckTablesExist(context, logger))
                    {
                        logger.LogError("✗ EnsureCreated() returned success but tables still don't exist!");
                        logger.LogInformation("This is a PostgreSQL issue - you need to DELETE the old database and create a new one.");
                        logger.LogInformation("Go to Render dashboard > Databases > Delete the 'flowher' instance");
                        logger.LogInformation("Then create a fresh PostgreSQL database instance and update DATABASE_URL");
                        return; // Exit - can't proceed without tables
                    }
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "✗ EnsureCreated() failed");
                    throw;
                }
            }
            else
            {
                logger.LogInformation("✓ Tables already exist");
            }

            logger.LogInformation("Starting data seeding...");
            
            // 1. Seed Admin User
            if (!context.Users.Any())
            {
                logger.LogInformation("Seeding admin user...");
                context.Users.Add(new User
                {
                    Username = "admin",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    Role = "Admin",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                });
                context.SaveChanges();
                logger.LogInformation("✓ Admin user (admin/Admin@123) seeded");
            }

            // 2. Seed Initial Products
            if (!context.Products.Any())
            {
                logger.LogInformation("Seeding sample products...");
                var productConfigs = new[]
                {
                    new { 
                        Name = "Pink Peony Bouquet", 
                        CloudinaryId = "unsplash/peony-pink",
                        Category = "peonies", 
                        Price = 1299m 
                    },
                    new { 
                        Name = "Midnight Crimson Roses", 
                        CloudinaryId = "unsplash/roses-crimson",
                        Category = "roses", 
                        Price = 1499m 
                    },
                    new { 
                        Name = "Sunshine Daisy Bunch", 
                        CloudinaryId = "unsplash/daisy-sunshine",
                        Category = "daisies", 
                        Price = 899m 
                    },
                    new { 
                        Name = "Meadow Wildflower Mix", 
                        CloudinaryId = "unsplash/wildflowers-meadow",
                        Category = "wildflowers", 
                        Price = 1199m 
                    }
                };

                foreach (var config in productConfigs)
                {
                    var product = new Product
                    {
                        Name = config.Name,
                        Description = $"{config.Name} - Artisanal paper floral arrangement handcrafted for lasting beauty.",
                        BasePrice = config.Price,
                        Category = config.Category,
                        EcoFriendly = true,
                        InStock = true,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    context.Products.Add(product);
                    context.SaveChanges(); // Save to get ID

                    // Add image reference
                    context.ProductImages.Add(new ProductImage
                    {
                        ProductId = product.Id,
                        CloudinaryPublicId = config.CloudinaryId,
                        Order = 0,
                        UploadedAt = DateTime.UtcNow
                    });
                    context.SaveChanges();
                }
                logger.LogInformation($"✓ {productConfigs.Length} sample products seeded");
            }
            
            logger.LogInformation("✓ Database initialization completed successfully");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "✗ Critical error during database initialization");
            // Don't throw - allow app to continue but log the error
        }
    }

    private static bool CheckTablesExist(ApplicationDbContext context, ILogger<Program> logger)
    {
        try
        {
            // Try to count users - this will fail if Users table doesn't exist
            int count = context.Users.Count();
            return true;
        }
        catch (Exception ex)
        {
            logger.LogInformation($"Table existence check: {ex.Message}");
            return false;
        }
    }
}

