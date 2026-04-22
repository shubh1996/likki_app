using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;
using LikkiAPI.DTOs;
using LikkiAPI.Models;
using LikkiAPI.Services;
using System.Security.Claims;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OrdersController> _logger;
    private readonly IEmailService _emailService;

    public OrdersController(ApplicationDbContext context, ILogger<OrdersController> logger, IEmailService emailService)
    {
        _context = context;
        _logger = logger;
        _emailService = emailService;
    }

    /// <summary>
    /// Get current user's orders
    /// </summary>
    [Authorize]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetUserOrders([FromQuery] string? status = null, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        if (userId == 0)
            return Unauthorized(new { message = "Invalid user ID in token" });

        IQueryable<Order> query = _context.Orders
            .Include(o => o.Items)
            .ThenInclude(oi => oi.Product)
            .Include(o => o.Payment)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt);

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(o => o.Status == status);
        }

        var totalCount = await query.CountAsync();
        var orders = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = orders.Select(MapToOrderDto).ToList();

        return Ok(new
        {
            data = dtos,
            pagination = new
            {
                page,
                pageSize,
                totalCount,
                totalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
            }
        });
    }

    /// <summary>
    /// Get single order details (user can only see their own)
    /// </summary>
    [Authorize]
    [HttpGet("{id}")]
    public async Task<ActionResult<OrderDto>> GetOrder(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        
        var order = await _context.Orders
            .Include(o => o.Items)
            .ThenInclude(oi => oi.Product)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
            return NotFound(new { message = "Order not found" });

        // Only user who created the order or admin can view it
        if (order.UserId != userId && !User.IsInRole("Admin"))
            return Forbid();

        return Ok(MapToOrderDto(order));
    }

    /// <summary>
    /// Create a new order (customer checkout)
    /// </summary>
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder([FromBody] CreateOrderRequest request)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        if (userId == 0)
            return Unauthorized(new { message = "Invalid user ID in token" });

        if (request.Items == null || request.Items.Count == 0)
            return BadRequest(new { message = "Order must contain at least one item" });

        try
        {
            var order = new Order
            {
                UserId = userId,
                OrderNumber = GenerateOrderNumber(),
                Status = "pending",
                DeliveryAddress = request.DeliveryAddress,
                Notes = request.Notes,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            decimal totalAmount = 0;

            // Add items to order
            foreach (var itemRequest in request.Items)
            {
                var product = await _context.Products.FindAsync(itemRequest.ProductId);
                if (product == null)
                {
                    _logger.LogWarning($"Product {itemRequest.ProductId} not found for order");
                    return NotFound(new { message = $"Product {itemRequest.ProductId} not found" });
                }

                // Calculate price based on selected options
                decimal itemPrice = product.BasePrice;

                if (itemRequest.SelectedQuantityStems.HasValue)
                {
                    var quantityOption = await _context.QuantityOptions
                        .FirstOrDefaultAsync(q => q.ProductId == itemRequest.ProductId && q.Stems == itemRequest.SelectedQuantityStems.Value);
                    
                    if (quantityOption != null)
                    {
                        itemPrice += quantityOption.PriceModifier;
                    }
                }

                if (!string.IsNullOrEmpty(itemRequest.SelectedCombo))
                {
                    var comboOption = await _context.ComboOptions
                        .FirstOrDefaultAsync(c => c.ProductId == itemRequest.ProductId && c.Name == itemRequest.SelectedCombo);
                    
                    if (comboOption != null)
                    {
                        itemPrice += comboOption.Price;
                    }
                }

                var orderItem = new OrderItem
                {
                    ProductId = itemRequest.ProductId,
                    Quantity = itemRequest.Quantity,
                    SelectedCombo = itemRequest.SelectedCombo,
                    SelectedQuantityStems = itemRequest.SelectedQuantityStems,
                    UnitPrice = itemPrice,
                    Subtotal = itemPrice * itemRequest.Quantity,
                    CreatedAt = DateTime.UtcNow
                };

                order.Items.Add(orderItem);
                totalAmount += orderItem.Subtotal;
            }

            order.TotalAmount = totalAmount;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"Order created: {order.OrderNumber} by user {userId}");
            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, MapToOrderDto(order));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating order");
            return StatusCode(500, new { message = "Failed to create order", details = ex.Message });
        }
    }

    /// <summary>
    /// Get all orders (Admin only)
    /// </summary>
    [Authorize]
    [HttpGet("admin/all")]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetAllOrders([FromQuery] string? status = null, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        IQueryable<Order> query = _context.Orders
            .Include(o => o.Items)
            .ThenInclude(oi => oi.Product)
            .Include(o => o.User)
            .Include(o => o.Payment)
            .OrderByDescending(o => o.CreatedAt);

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(o => o.Status == status);
        }

        var totalCount = await query.CountAsync();
        var orders = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = orders.Select(MapToOrderDto).ToList();

        return Ok(new
        {
            data = dtos,
            pagination = new
            {
                page,
                pageSize,
                totalCount,
                totalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
            }
        });
    }

    /// <summary>
    /// Update order status (Admin only)
    /// </summary>
    [Authorize]
    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusRequest request)
    {
        var validStatuses = new[] { "pending", "processing", "packed", "shipped", "delivered", "cancelled" };
        
        if (!validStatuses.Contains(request.Status))
            return BadRequest(new { message = $"Invalid status. Valid values: {string.Join(", ", validStatuses)}" });

        var order = await _context.Orders.FindAsync(id);
        if (order == null)
            return NotFound(new { message = "Order not found" });

        var oldStatus = order.Status;
        order.Status = request.Status;
        order.UpdatedAt = DateTime.UtcNow;

        if (request.Status == "shipped" && order.ShippedAt == null)
            order.ShippedAt = DateTime.UtcNow;

        if (request.Status == "delivered" && order.DeliveredAt == null)
            order.DeliveredAt = DateTime.UtcNow;

        if (!string.IsNullOrEmpty(request.TrackingNumber))
            order.TrackingNumber = request.TrackingNumber;

        if (!string.IsNullOrEmpty(request.Notes))
            order.Notes = request.Notes;

        try
        {
            await _context.SaveChangesAsync();
            _logger.LogInformation($"Order {id} status updated: {oldStatus} → {request.Status}");

            // Send review request email when order is delivered
            if (request.Status == "delivered" && oldStatus != "delivered")
            {
                _ = Task.Run(async () =>
                {
                    try
                    {
                        var user = await _context.Users.FindAsync(order.UserId);
                        var email = user?.Email ?? user?.GoogleEmail;
                        var customerName = user?.FullName ?? user?.Username ?? "Customer";

                        if (!string.IsNullOrEmpty(email))
                        {
                            await _emailService.SendEmailAsync(
                                email,
                                $"Your Likki order {order.OrderNumber} has been delivered! 🌸",
                                GetDeliveryReviewEmailHtml(customerName, order.OrderNumber)
                            );
                            _logger.LogInformation($"Delivery review email sent to {email} for order {order.OrderNumber}");
                        }
                        else
                        {
                            _logger.LogWarning($"No email found for user {order.UserId}, skipping delivery review email");
                        }
                    }
                    catch (Exception emailEx)
                    {
                        _logger.LogError(emailEx, $"Failed to send delivery review email for order {order.OrderNumber}");
                    }
                });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error updating order {id}");
            return StatusCode(500, new { message = "Failed to update order status", details = ex.Message });
        }
    }

    private static string GetDeliveryReviewEmailHtml(string customerName, string orderNumber)
    {
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
</head>
<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f0;'>
    <div style='background: linear-gradient(135deg, #2d5016 0%, #3d6b1e 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
        <h1 style='color: white; margin: 0; font-size: 28px;'>Likki</h1>
        <p style='color: #c5e1a5; margin: 10px 0 0 0; font-size: 14px;'>Forever in bloom</p>
    </div>

    <div style='background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none;'>
        <h2 style='color: #2d5016; margin-top: 0;'>Your flowers have arrived! 🌸</h2>

        <p>Hi {customerName},</p>

        <p>We hope you're loving your Likki flowers from order <strong>{orderNumber}</strong>! Our handcrafted everlasting botanicals are made with love, and we'd be thrilled to hear how you feel about them.</p>

        <div style='background: linear-gradient(135deg, #fffbeb, #fef3c7); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center; border: 1px solid #fde68a;'>
            <p style='font-size: 18px; font-weight: bold; color: #92400e; margin: 0 0 8px 0;'>⭐ Share Your Experience</p>
            <p style='color: #78350f; margin: 0 0 20px 0; font-size: 14px;'>Your review helps other flower lovers discover Likki!</p>

            <a href='https://g.page/r/CUwMtFVpQTwfEAI/review' style='display: inline-block; background: #2d5016; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin: 5px;'>
                ⭐ Review on Google
            </a>

            <br/>

            <a href='https://www.likki.app/feedback' style='display: inline-block; background: white; color: #2d5016; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; margin: 10px 5px 0 5px; border: 2px solid #2d5016;'>
                Share Feedback on Our Website
            </a>
        </div>

        <div style='background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;'>
            <p style='margin: 0; font-size: 14px;'>
                <strong>🌱 Remember:</strong> Your Likki flowers contain real plantable seeds!
                After enjoying your everlasting blooms, plant the seeds to grow real flowers.
            </p>
        </div>

        <p style='color: #666; font-size: 14px;'>
            Not happy with your order? We offer a <strong>3-day return policy</strong> from delivery.
            Just reply to this email or contact us at <a href='mailto:contact@likki.app' style='color: #2d5016;'>contact@likki.app</a>.
        </p>
    </div>

    <div style='background: #2d5016; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;'>
        <p style='color: #c5e1a5; margin: 0 0 5px 0; font-size: 14px;'>
            Thank you for choosing sustainable beauty 🌿
        </p>
        <p style='color: #7cb342; margin: 0; font-size: 12px;'>
            &copy; 2026 Likki App
        </p>
    </div>
</body>
</html>";
    }

    /// <summary>
    /// Cancel order
    /// </summary>
    [Authorize]
    [HttpPost("{id}/cancel")]
    public async Task<IActionResult> CancelOrder(int id)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order == null)
            return NotFound(new { message = "Order not found" });

        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        
        // Only order owner or admin can cancel
        if (order.UserId != userId && !User.IsInRole("Admin"))
            return Forbid();

        // Can only cancel pending or processing orders
        if (order.Status != "pending" && order.Status != "processing")
            return BadRequest(new { message = $"Cannot cancel order with status '{order.Status}'" });

        order.Status = "cancelled";
        order.UpdatedAt = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
            _logger.LogInformation($"Order {order.OrderNumber} cancelled by user {userId}");
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error cancelling order {id}");
            return StatusCode(500, new { message = "Failed to cancel order", details = ex.Message });
        }
    }

    // Helper methods

    private string GenerateOrderNumber()
    {
        // Format: ORD-YYYY-XXXXXX (e.g., ORD-2026-000123)
        var year = DateTime.UtcNow.Year;
        var random = new Random();
        var randomPart = random.Next(1000000).ToString("D6");
        return $"ORD-{year}-{randomPart}";
    }

    private OrderDto MapToOrderDto(Order order)
    {
        return new OrderDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            DeliveryAddress = order.DeliveryAddress,
            TrackingNumber = order.TrackingNumber,
            CreatedAt = order.CreatedAt,
            ShippedAt = order.ShippedAt,
            DeliveredAt = order.DeliveredAt,
            Items = order.Items.Select(oi => new OrderItemDto
            {
                Id = oi.Id,
                ProductId = oi.ProductId,
                ProductName = oi.Product?.Name ?? "Unknown",
                Quantity = oi.Quantity,
                SelectedCombo = oi.SelectedCombo,
                SelectedQuantityStems = oi.SelectedQuantityStems,
                UnitPrice = oi.UnitPrice,
                Subtotal = oi.Subtotal
            }).ToList(),
            Payment = order.Payment != null ? new PaymentDto
            {
                Id = order.Payment.Id,
                Amount = order.Payment.Amount,
                Currency = order.Payment.Currency,
                Status = order.Payment.Status,
                Method = order.Payment.Method,
                TransactionId = order.Payment.TransactionId,
                CreatedAt = order.Payment.CreatedAt
            } : null,
            CustomerName = order.User?.FullName ?? order.User?.Username,
            CustomerPhone = order.User?.Phone,
            CustomerEmail = order.User?.Email ?? order.User?.GoogleEmail
        };
    }
}
