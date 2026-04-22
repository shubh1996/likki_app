using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnalyticsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<AnalyticsController> _logger;

    public AnalyticsController(ApplicationDbContext context, ILogger<AnalyticsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Get overall dashboard analytics
    /// </summary>
    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardAnalytics>> GetDashboardAnalytics()
    {
        try
        {
            var now = DateTime.UtcNow;
            var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
            var startOfLastMonth = startOfMonth.AddMonths(-1);
            var startOfWeek = new DateTime(now.Year, now.Month, now.Day, 0, 0, 0, DateTimeKind.Utc).AddDays(-(int)now.DayOfWeek);

            // Total revenue (use ToListAsync + Sum for SQLite compatibility)
            var totalRevenue = (await _context.Orders
                .Where(o => o.Status != "cancelled")
                .Select(o => o.TotalAmount)
                .ToListAsync()).Sum();

            // This month revenue
            var thisMonthRevenue = (await _context.Orders
                .Where(o => o.CreatedAt >= startOfMonth && o.Status != "cancelled")
                .Select(o => o.TotalAmount)
                .ToListAsync()).Sum();

            // Last month revenue (for comparison)
            var lastMonthRevenue = (await _context.Orders
                .Where(o => o.CreatedAt >= startOfLastMonth && o.CreatedAt < startOfMonth && o.Status != "cancelled")
                .Select(o => o.TotalAmount)
                .ToListAsync()).Sum();

            // Order counts
            var totalOrders = await _context.Orders.CountAsync();
            var pendingOrders = await _context.Orders.CountAsync(o => o.Status == "pending");
            var processingOrders = await _context.Orders.CountAsync(o => o.Status == "processing");
            var shippedOrders = await _context.Orders.CountAsync(o => o.Status == "shipped");
            var deliveredOrders = await _context.Orders.CountAsync(o => o.Status == "delivered");
            var cancelledOrders = await _context.Orders.CountAsync(o => o.Status == "cancelled");

            // This week orders
            var thisWeekOrders = await _context.Orders.CountAsync(o => o.CreatedAt >= startOfWeek);

            // Customer stats
            var totalCustomers = await _context.Users.CountAsync(u => u.Role != "admin");
            var newCustomersThisMonth = await _context.Users
                .CountAsync(u => u.CreatedAt >= startOfMonth && u.Role != "admin");

            // Product stats
            var totalProducts = await _context.Products.CountAsync();
            var inStockProducts = await _context.Products.CountAsync(p => p.InStock);

            // Average order value (client-side for SQLite)
            var nonCancelledOrders = await _context.Orders
                .Where(o => o.Status != "cancelled")
                .Select(o => o.TotalAmount)
                .ToListAsync();
            var avgOrderValue = nonCancelledOrders.Count > 0
                ? nonCancelledOrders.Average()
                : 0;

            // Recent orders (last 5)
            var recentOrders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.Items)
                .OrderByDescending(o => o.CreatedAt)
                .Take(5)
                .Select(o => new RecentOrderDto
                {
                    Id = o.Id,
                    OrderNumber = o.OrderNumber,
                    CustomerName = o.User.FullName ?? o.User.Phone,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    ItemCount = o.Items.Count,
                    CreatedAt = o.CreatedAt
                })
                .ToListAsync();

            // Top products by order count (client-side for SQLite)
            var orderItems = await _context.OrderItems
                .Include(oi => oi.Product)
                .ToListAsync();
            var topProducts = orderItems
                .GroupBy(oi => new { oi.ProductId, oi.Product.Name })
                .Select(g => new TopProductDto
                {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.Name,
                    OrderCount = g.Count(),
                    TotalQuantity = g.Sum(oi => oi.Quantity),
                    TotalRevenue = g.Sum(oi => oi.Subtotal)
                })
                .OrderByDescending(p => p.OrderCount)
                .Take(5)
                .ToList();

            // Revenue growth percentage
            var revenueGrowth = lastMonthRevenue > 0
                ? Math.Round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100, 1)
                : 0;

            return Ok(new DashboardAnalytics
            {
                TotalRevenue = totalRevenue,
                ThisMonthRevenue = thisMonthRevenue,
                LastMonthRevenue = lastMonthRevenue,
                RevenueGrowthPercent = (decimal)revenueGrowth,
                AverageOrderValue = avgOrderValue,
                TotalOrders = totalOrders,
                PendingOrders = pendingOrders,
                ProcessingOrders = processingOrders,
                ShippedOrders = shippedOrders,
                DeliveredOrders = deliveredOrders,
                CancelledOrders = cancelledOrders,
                ThisWeekOrders = thisWeekOrders,
                TotalCustomers = totalCustomers,
                NewCustomersThisMonth = newCustomersThisMonth,
                TotalProducts = totalProducts,
                InStockProducts = inStockProducts,
                RecentOrders = recentOrders,
                TopProducts = topProducts
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching dashboard analytics");
            return StatusCode(500, new { message = "Error fetching analytics", error = ex.Message });
        }
    }

    /// <summary>
    /// Get daily revenue for chart (last 30 days)
    /// </summary>
    [HttpGet("revenue/daily")]
    public async Task<ActionResult<IEnumerable<DailyRevenueDto>>> GetDailyRevenue([FromQuery] int days = 30)
    {
        try
        {
            var utcNow = DateTime.UtcNow;
            var startDate = new DateTime(utcNow.Year, utcNow.Month, utcNow.Day, 0, 0, 0, DateTimeKind.Utc).AddDays(-days);

            // Client-side grouping for SQLite compatibility
            var orders = await _context.Orders
                .Where(o => o.CreatedAt >= startDate && o.Status != "cancelled")
                .ToListAsync();
            var dailyRevenue = orders
                .GroupBy(o => o.CreatedAt.Date)
                .Select(g => new DailyRevenueDto
                {
                    Date = g.Key,
                    Revenue = g.Sum(o => o.TotalAmount),
                    OrderCount = g.Count()
                })
                .OrderBy(d => d.Date)
                .ToList();

            // Fill in missing days with zero
            var allDays = new List<DailyRevenueDto>();
            var endDate = new DateTime(utcNow.Year, utcNow.Month, utcNow.Day, 0, 0, 0, DateTimeKind.Utc);
            for (var date = startDate; date <= endDate; date = date.AddDays(1))
            {
                var existing = dailyRevenue.FirstOrDefault(d => d.Date == date);
                allDays.Add(existing ?? new DailyRevenueDto { Date = date, Revenue = 0, OrderCount = 0 });
            }

            return Ok(allDays);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching daily revenue");
            return StatusCode(500, new { message = "Error fetching revenue data", error = ex.Message });
        }
    }

    /// <summary>
    /// Get orders by status breakdown
    /// </summary>
    [HttpGet("orders/status-breakdown")]
    public async Task<ActionResult<IEnumerable<StatusBreakdownDto>>> GetOrderStatusBreakdown()
    {
        try
        {
            // Client-side grouping for SQLite compatibility
            var allOrders = await _context.Orders.ToListAsync();
            var breakdown = allOrders
                .GroupBy(o => o.Status)
                .Select(g => new StatusBreakdownDto
                {
                    Status = g.Key,
                    Count = g.Count(),
                    TotalAmount = g.Sum(o => o.TotalAmount)
                })
                .ToList();

            return Ok(breakdown);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching status breakdown");
            return StatusCode(500, new { message = "Error fetching status breakdown", error = ex.Message });
        }
    }
}

// DTOs for Analytics
public class DashboardAnalytics
{
    public decimal TotalRevenue { get; set; }
    public decimal ThisMonthRevenue { get; set; }
    public decimal LastMonthRevenue { get; set; }
    public decimal RevenueGrowthPercent { get; set; }
    public decimal AverageOrderValue { get; set; }
    public int TotalOrders { get; set; }
    public int PendingOrders { get; set; }
    public int ProcessingOrders { get; set; }
    public int ShippedOrders { get; set; }
    public int DeliveredOrders { get; set; }
    public int CancelledOrders { get; set; }
    public int ThisWeekOrders { get; set; }
    public int TotalCustomers { get; set; }
    public int NewCustomersThisMonth { get; set; }
    public int TotalProducts { get; set; }
    public int InStockProducts { get; set; }
    public List<RecentOrderDto> RecentOrders { get; set; } = new();
    public List<TopProductDto> TopProducts { get; set; } = new();
}

public class RecentOrderDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ItemCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class TopProductDto
{
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int OrderCount { get; set; }
    public int TotalQuantity { get; set; }
    public decimal TotalRevenue { get; set; }
}

public class DailyRevenueDto
{
    public DateTime Date { get; set; }
    public decimal Revenue { get; set; }
    public int OrderCount { get; set; }
}

public class StatusBreakdownDto
{
    public string Status { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal TotalAmount { get; set; }
}
