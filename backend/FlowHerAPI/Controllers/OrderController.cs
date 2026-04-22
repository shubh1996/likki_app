using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;
using LikkiAPI.DTOs;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OrderController> _logger;

    public OrderController(ApplicationDbContext context, ILogger<OrderController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Get all orders for the current user (paginated)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<OrderHistoryPageDto>> GetOrders(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string status = null)
    {
        try
        {
            // Extract username/phone from JWT token claims (stored as "Name" claim)
            var phoneFromToken = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? 
                                 User.FindFirst("phone")?.Value;

            if (string.IsNullOrEmpty(phoneFromToken))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == phoneFromToken || u.Username == phoneFromToken);

            if (user == null)
                return NotFound(new { message = "User not found" });

            // Get user's orders with filtering
            var query = _context.Orders
                .Where(o => o.UserId == user.Id)
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .Include(o => o.Payment)
                .OrderByDescending(o => o.CreatedAt) as IQueryable<Models.Order>;

            // Apply status filter if provided
            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(o => o.Status.ToLower() == status.ToLower());
            }

            var totalCount = await query.CountAsync();
            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

            // Apply pagination
            var orders = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var orderDtos = orders.Select(o => MapToOrderHistoryDto(o)).ToList();

            var response = new OrderHistoryPageDto
            {
                Orders = orderDtos,
                TotalCount = totalCount,
                TotalPages = totalPages,
                CurrentPage = page,
                PageSize = pageSize
            };

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching orders");
            return StatusCode(500, new { message = "Error fetching orders", error = ex.Message });
        }
    }

    /// <summary>
    /// Get details for a specific order
    /// </summary>
    [HttpGet("{orderId}")]
    public async Task<ActionResult<OrderHistoryDto>> GetOrderById([FromRoute] int orderId)
    {
        try
        {
            // Extract username/phone from JWT token claims (stored as "Name" claim)
            var phoneFromToken = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? 
                                 User.FindFirst("phone")?.Value;

            if (string.IsNullOrEmpty(phoneFromToken))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == phoneFromToken || u.Username == phoneFromToken);

            if (user == null)
                return NotFound(new { message = "User not found" });

            var order = await _context.Orders
                .Where(o => o.Id == orderId && o.UserId == user.Id)
                .Include(o => o.Items)
                .ThenInclude(oi => oi.Product)
                .Include(o => o.Payment)
                .FirstOrDefaultAsync();

            if (order == null)
                return NotFound(new { message = "Order not found" });

            return Ok(MapToOrderHistoryDto(order));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching order details");
            return StatusCode(500, new { message = "Error fetching order", error = ex.Message });
        }
    }

    /// <summary>
    /// Get order summary for dashboard (total spent, pending orders, etc.)
    /// </summary>
    [HttpGet("summary/dashboard")]
    public async Task<ActionResult<OrderSummaryDto>> GetOrderSummary()
    {
        try
        {
            // Extract username/phone from JWT token claims (stored as "Name" claim)
            var phoneFromToken = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value ?? 
                                 User.FindFirst("phone")?.Value;

            if (string.IsNullOrEmpty(phoneFromToken))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Phone == phoneFromToken || u.Username == phoneFromToken);

            if (user == null)
                return NotFound(new { message = "User not found" });

            var orders = await _context.Orders
                .Where(o => o.UserId == user.Id)
                .Include(o => o.Items)
                .Include(o => o.Payment)
                .ToListAsync();

            var totalSpent = orders
                .Where(o => o.Payment != null && o.Payment.Status == "success")
                .Sum(o => o.Payment.Amount);

            var pendingOrders = orders
                .Where(o => o.Status != "delivered" && o.Status != "cancelled")
                .Count();

            var completedOrders = orders
                .Where(o => o.Status == "delivered")
                .Count();

            var cancelledOrders = orders
                .Where(o => o.Status == "cancelled")
                .Count();

            var summary = new OrderSummaryDto
            {
                TotalOrdersCount = orders.Count,
                TotalAmountSpent = totalSpent,
                PendingOrdersCount = pendingOrders,
                CompletedOrdersCount = completedOrders,
                CancelledOrdersCount = cancelledOrders,
                RecentOrderCount = Math.Min(5, orders.Count),
                LastOrderDate = orders.Any() ? orders.Max(o => o.CreatedAt) : null,
                AverageOrderValue = orders.Count > 0 ? orders.Average(o => o.TotalAmount) : 0
            };

            return Ok(summary);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching order summary");
            return StatusCode(500, new { message = "Error fetching summary", error = ex.Message });
        }
    }

    /// <summary>
    /// Helper method to map Order model to OrderHistoryDto
    /// </summary>
    private OrderHistoryDto MapToOrderHistoryDto(Models.Order order)
    {
        return new OrderHistoryDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            ShippingAddress = order.DeliveryAddress,
            TrackingNumber = order.TrackingNumber,
            CreatedAt = order.CreatedAt,
            UpdatedAt = order.UpdatedAt,
            EstimatedDeliveryDate = order.DeliveredAt,
            OrderItems = order.Items
                .Select(oi => new OrderItemHistoryDto
                {
                    Id = oi.Id,
                    ProductId = oi.ProductId,
                    ProductName = oi.Product?.Name ?? "Unknown Product",
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.Subtotal,
                    SelectedComboOptions = oi.SelectedCombo,
                    SelectedQuantityOptions = oi.SelectedQuantityStems?.ToString()
                })
                .ToList(),
            Payment = order.Payment != null
                ? new PaymentHistoryDto
                {
                    Id = order.Payment.Id,
                    Amount = order.Payment.Amount,
                    Status = order.Payment.Status,
                    PaymentMethod = order.Payment.Method,
                    PaymentRef = order.Payment.TransactionId,
                    PaymentId = order.Payment.TransactionId,
                    TransactionId = order.Payment.TransactionId,
                    CreatedAt = order.Payment.CreatedAt
                }
                : null
        };
    }
}
