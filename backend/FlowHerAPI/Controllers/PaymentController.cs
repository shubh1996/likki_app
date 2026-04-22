using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LikkiAPI.Data;
using LikkiAPI.DTOs;
using LikkiAPI.Models;
using System.Security.Claims;
using Order = LikkiAPI.Models.Order;
using Payment = LikkiAPI.Models.Payment;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly ILogger<PaymentController> _logger;
    private readonly ApplicationDbContext _context;

    public PaymentController(ILogger<PaymentController> logger, ApplicationDbContext context)
    {
        _logger = logger;
        _context = context;
    }

    [HttpGet("status")]
    public ActionResult GetStatus() => Ok(new { status = "ok", mode = "local-dummy" });

    /// <summary>
    /// Create a dummy order reference (no external gateway)
    /// </summary>
    [HttpPost("create-order")]
    [Authorize]
    public ActionResult<CreateOrderResponse> CreateOrder([FromBody] CreateOrderRequest2 request)
    {
        var dummyOrderRef = $"LOCAL-{DateTime.UtcNow.Ticks}";
        return Ok(new CreateOrderResponse
        {
            Success = true,
            OrderRef = dummyOrderRef,
            Amount = request.Amount,
            Message = "Order reference created"
        });
    }

    /// <summary>
    /// Confirm order and save to database (dummy payment — always succeeds)
    /// </summary>
    [HttpPost("verify")]
    [Authorize]
    public async Task<ActionResult<ConfirmOrderResponse>> ConfirmOrder([FromBody] ConfirmOrderRequest request)
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            if (userId == 0)
                return Unauthorized(new ConfirmOrderResponse { Success = false, Message = "Invalid user" });

            var orderNumber = $"ORD-{DateTime.UtcNow.Year}-{new Random().Next(1000000):D6}";
            var order = new Order
            {
                UserId = userId,
                OrderNumber = orderNumber,
                TotalAmount = request.Amount,
                Status = "processing",
                DeliveryAddress = request.DeliveryAddress,
                Notes = request.Notes,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            foreach (var item in request.Items)
            {
                order.Items.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    SelectedCombo = item.SelectedCombo,
                    SelectedQuantityStems = item.SelectedQuantityStems,
                    UnitPrice = item.UnitPrice,
                    Subtotal = item.UnitPrice * item.Quantity,
                    CreatedAt = DateTime.UtcNow
                });
            }

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            var payment = new Payment
            {
                OrderId = order.Id,
                Amount = request.Amount,
                Currency = "INR",
                Status = "success",
                Method = "dummy",
                TransactionId = request.OrderRef ?? $"DUMMY-{DateTime.UtcNow.Ticks}",
                ReceiptNumber = orderNumber,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Payments.Add(payment);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Order {OrderNumber} created for user {UserId}", orderNumber, userId);

            return Ok(new ConfirmOrderResponse
            {
                Success = true,
                Message = "Order placed successfully",
                OrderNumber = orderNumber,
                DbOrderId = order.Id
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create order");
            return BadRequest(new ConfirmOrderResponse { Success = false, Message = $"Order failed: {ex.Message}" });
        }
    }
}
