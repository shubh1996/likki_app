using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;
using LikkiAPI.Models;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeedController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<SeedController> _logger;
    private readonly IWebHostEnvironment _env;

    public SeedController(ApplicationDbContext context, ILogger<SeedController> logger, IWebHostEnvironment env)
    {
        _context = context;
        _logger = logger;
        _env = env;
    }

    /// <summary>
    /// Seed mock orders for testing (Development only)
    /// </summary>
    [HttpPost("mock-orders")]
    public async Task<IActionResult> SeedMockOrders()
    {
        // Only allow in Development
        if (!_env.IsDevelopment())
        {
            return NotFound();
        }

        try
        {
            // Get or create a test user
            var user = await _context.Users.FirstOrDefaultAsync();
            if (user == null)
            {
                user = new User
                {
                    Phone = "+919986857745",
                    Username = "testuser",
                    FullName = "Test User",
                    Email = "test@flowher.com",
                    PasswordHash = "dummy",
                    OtpVerified = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-30)
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            // Create additional test users
            var users = new List<User> { user };
            var testUsers = new[]
            {
                new User { Phone = "+919876543210", Username = "priya", FullName = "Priya Sharma", Email = "priya@example.com", PasswordHash = "dummy", OtpVerified = true, CreatedAt = DateTime.UtcNow.AddDays(-25) },
                new User { Phone = "+919123456789", Username = "rahul", FullName = "Rahul Verma", Email = "rahul@example.com", PasswordHash = "dummy", OtpVerified = true, CreatedAt = DateTime.UtcNow.AddDays(-20) },
                new User { Phone = "+918765432109", Username = "anita", FullName = "Anita Singh", Email = "anita@example.com", PasswordHash = "dummy", OtpVerified = true, CreatedAt = DateTime.UtcNow.AddDays(-15) },
                new User { Phone = "+917654321098", Username = "vikram", FullName = "Vikram Patel", Email = "vikram@example.com", PasswordHash = "dummy", OtpVerified = true, CreatedAt = DateTime.UtcNow.AddDays(-10) },
            };

            foreach (var testUser in testUsers)
            {
                if (!await _context.Users.AnyAsync(u => u.Phone == testUser.Phone))
                {
                    _context.Users.Add(testUser);
                    users.Add(testUser);
                }
            }
            await _context.SaveChangesAsync();
            users = await _context.Users.ToListAsync();

            // Get products
            var products = await _context.Products.ToListAsync();
            if (products.Count == 0)
            {
                return BadRequest(new { message = "No products found. Please add products first." });
            }

            var random = new Random();
            var statuses = new[] { "pending", "processing", "shipped", "delivered", "cancelled" };
            var addresses = new[]
            {
                "123 MG Road, Koramangala\nBangalore, Karnataka 560034",
                "456 Linking Road, Bandra West\nMumbai, Maharashtra 400050",
                "789 Connaught Place\nNew Delhi 110001",
                "321 Anna Salai, T Nagar\nChennai, Tamil Nadu 600017",
                "654 Park Street\nKolkata, West Bengal 700016",
                "987 FC Road, Shivaji Nagar\nPune, Maharashtra 411005",
                "147 MG Road, Camp\nPune, Maharashtra 411001",
                "258 Brigade Road\nBangalore, Karnataka 560001",
            };

            var ordersCreated = 0;
            var startDate = DateTime.UtcNow.AddDays(-30);

            // Create 20 mock orders spread over the last 30 days
            for (int i = 0; i < 20; i++)
            {
                var orderUser = users[random.Next(users.Count)];
                var status = statuses[random.Next(statuses.Length)];
                var orderDate = startDate.AddDays(random.Next(30)).AddHours(random.Next(24));
                var product = products[random.Next(products.Count)];
                var quantity = random.Next(1, 4);
                var unitPrice = product.BasePrice + (random.Next(0, 3) * 100); // Add some variation
                var subtotal = unitPrice * quantity;

                var order = new Order
                {
                    UserId = orderUser.Id,
                    OrderNumber = $"ORD-2026-{(1000 + i):D4}",
                    TotalAmount = subtotal,
                    Status = status,
                    DeliveryAddress = addresses[random.Next(addresses.Length)],
                    CreatedAt = orderDate,
                    UpdatedAt = orderDate,
                };

                // Set shipped/delivered dates based on status
                if (status == "shipped" || status == "delivered")
                {
                    order.ShippedAt = orderDate.AddDays(random.Next(1, 3));
                    order.TrackingNumber = $"TRK{random.Next(100000000, 999999999)}";
                }
                if (status == "delivered")
                {
                    order.DeliveredAt = order.ShippedAt?.AddDays(random.Next(1, 4));
                }

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // Add order items
                var orderItem = new OrderItem
                {
                    OrderId = order.Id,
                    ProductId = product.Id,
                    Quantity = quantity,
                    SelectedCombo = random.Next(2) == 0 ? "Gift Wrap" : null,
                    SelectedQuantityStems = random.Next(2) == 0 ? 24 : 12,
                    UnitPrice = unitPrice,
                    Subtotal = subtotal,
                    CreatedAt = orderDate
                };
                _context.OrderItems.Add(orderItem);

                // Add payment for non-pending orders
                if (status != "pending" && status != "cancelled")
                {
                    var payment = new Payment
                    {
                        OrderId = order.Id,
                        Amount = subtotal,
                        Currency = "INR",
                        Status = "success",
                        Method = "dummy",
                        TransactionId = $"pay_{Guid.NewGuid().ToString("N")[..20]}",
                        ReceiptNumber = $"RCP-{order.OrderNumber}",
                        CreatedAt = orderDate,
                        UpdatedAt = orderDate
                    };
                    _context.Payments.Add(payment);
                }
                else if (status == "cancelled")
                {
                    var payment = new Payment
                    {
                        OrderId = order.Id,
                        Amount = subtotal,
                        Currency = "INR",
                        Status = "refunded",
                        Method = "dummy",
                        TransactionId = $"pay_{Guid.NewGuid().ToString("N")[..20]}",
                        RefundedAmount = subtotal,
                        RefundedAt = orderDate.AddDays(1),
                        RefundReason = "Order cancelled by customer",
                        CreatedAt = orderDate,
                        UpdatedAt = orderDate.AddDays(1)
                    };
                    _context.Payments.Add(payment);
                }

                ordersCreated++;
            }

            await _context.SaveChangesAsync();

            _logger.LogInformation("Seeded {Count} mock orders", ordersCreated);

            return Ok(new {
                message = $"Successfully created {ordersCreated} mock orders",
                ordersCreated,
                usersCount = users.Count,
                productsCount = products.Count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to seed mock orders");
            return StatusCode(500, new { message = $"Failed to seed orders: {ex.Message}" });
        }
    }

    /// <summary>
    /// Clear all mock orders (Development only)
    /// </summary>
    [HttpDelete("mock-orders")]
    public async Task<IActionResult> ClearMockOrders()
    {
        if (!_env.IsDevelopment())
        {
            return NotFound();
        }

        try
        {
            // Delete payments first (FK constraint)
            var payments = await _context.Payments.ToListAsync();
            _context.Payments.RemoveRange(payments);

            // Delete order items
            var orderItems = await _context.OrderItems.ToListAsync();
            _context.OrderItems.RemoveRange(orderItems);

            // Delete orders
            var orders = await _context.Orders.ToListAsync();
            _context.Orders.RemoveRange(orders);

            await _context.SaveChangesAsync();

            return Ok(new { message = "All orders cleared" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to clear orders");
            return StatusCode(500, new { message = $"Failed to clear orders: {ex.Message}" });
        }
    }
}
