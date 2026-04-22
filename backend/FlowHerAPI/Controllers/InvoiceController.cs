using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using LikkiAPI.Services;
using LikkiAPI.Data;
using Microsoft.EntityFrameworkCore;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoiceController : ControllerBase
{
    private readonly IInvoiceService _invoiceService;
    private readonly IEmailService _emailService;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<InvoiceController> _logger;

    public InvoiceController(
        IInvoiceService invoiceService,
        IEmailService emailService,
        ApplicationDbContext context,
        ILogger<InvoiceController> logger)
    {
        _invoiceService = invoiceService;
        _emailService = emailService;
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Generate invoice for an order (called after payment success)
    /// </summary>
    [HttpPost("generate/{orderId}")]
    [Authorize]
    public async Task<IActionResult> GenerateInvoice(int orderId)
    {
        try
        {
            // Verify user owns this order (or is admin)
            var userId = GetUserIdFromToken();
            var order = await _context.Orders
                .Include(o => o.User)
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null)
            {
                return NotFound(new { message = "Order not found" });
            }

            // Check authorization
            var userRole = User.FindFirst("role")?.Value ?? User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            if (order.UserId != userId && userRole?.ToLower() != "admin")
            {
                return Forbid();
            }

            var invoice = await _invoiceService.GenerateInvoiceAsync(orderId);

            // Send invoice email if user has email
            var emailSent = false;
            if (!string.IsNullOrEmpty(order.User.Email))
            {
                var invoiceHtml = await _invoiceService.GenerateInvoiceHtmlAsync(invoice.Id);
                var (success, emailMessage) = await _emailService.SendInvoiceEmailAsync(
                    order.User.Email,
                    order.User.FullName ?? order.User.Username ?? "Customer",
                    invoice.InvoiceNumber,
                    invoiceHtml,
                    invoice.GrandTotal
                );
                emailSent = success;
                if (!success)
                {
                    _logger.LogWarning("Failed to send invoice email: {Message}", emailMessage);
                }
            }

            return Ok(new
            {
                message = "Invoice generated successfully",
                emailSent,
                invoice = new
                {
                    invoice.Id,
                    invoice.InvoiceNumber,
                    invoice.InvoiceDate,
                    invoice.GrandTotal,
                    invoice.Status,
                    orderNumber = order.OrderNumber
                }
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating invoice for order {OrderId}", orderId);
            return StatusCode(500, new { message = "Error generating invoice" });
        }
    }

    /// <summary>
    /// Get invoice details by order ID
    /// </summary>
    [HttpGet("order/{orderId}")]
    [Authorize]
    public async Task<IActionResult> GetInvoiceByOrder(int orderId)
    {
        try
        {
            var userId = GetUserIdFromToken();
            var order = await _context.Orders.FindAsync(orderId);

            if (order == null)
            {
                return NotFound(new { message = "Order not found" });
            }

            // Check authorization
            var userRole = User.FindFirst("role")?.Value ?? User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            if (order.UserId != userId && userRole?.ToLower() != "admin")
            {
                return Forbid();
            }

            var invoice = await _invoiceService.GetInvoiceByOrderIdAsync(orderId);

            if (invoice == null)
            {
                return NotFound(new { message = "Invoice not found for this order" });
            }

            return Ok(MapInvoiceToDto(invoice));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching invoice for order {OrderId}", orderId);
            return StatusCode(500, new { message = "Error fetching invoice" });
        }
    }

    /// <summary>
    /// Get invoice by invoice number
    /// </summary>
    [HttpGet("{invoiceNumber}")]
    [Authorize]
    public async Task<IActionResult> GetInvoiceByNumber(string invoiceNumber)
    {
        try
        {
            var invoice = await _invoiceService.GetInvoiceByNumberAsync(invoiceNumber);

            if (invoice == null)
            {
                return NotFound(new { message = "Invoice not found" });
            }

            // Check authorization
            var userId = GetUserIdFromToken();
            var userRole = User.FindFirst("role")?.Value ?? User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            if (invoice.Order.UserId != userId && userRole?.ToLower() != "admin")
            {
                return Forbid();
            }

            return Ok(MapInvoiceToDto(invoice));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching invoice {InvoiceNumber}", invoiceNumber);
            return StatusCode(500, new { message = "Error fetching invoice" });
        }
    }

    /// <summary>
    /// Get printable HTML invoice
    /// </summary>
    [HttpGet("{invoiceNumber}/html")]
    public async Task<IActionResult> GetInvoiceHtml(string invoiceNumber)
    {
        try
        {
            var invoice = await _invoiceService.GetInvoiceByNumberAsync(invoiceNumber);

            if (invoice == null)
            {
                return NotFound(new { message = "Invoice not found" });
            }

            var html = await _invoiceService.GenerateInvoiceHtmlAsync(invoice.Id);
            return Content(html, "text/html");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating HTML invoice for {InvoiceNumber}", invoiceNumber);
            return StatusCode(500, new { message = "Error generating invoice" });
        }
    }

    /// <summary>
    /// Get all invoices for the authenticated user
    /// </summary>
    [HttpGet("my-invoices")]
    [Authorize]
    public async Task<IActionResult> GetMyInvoices()
    {
        try
        {
            var userId = GetUserIdFromToken();

            var invoices = await _context.Invoices
                .Include(i => i.Order)
                .Where(i => i.Order.UserId == userId)
                .OrderByDescending(i => i.CreatedAt)
                .Select(i => new
                {
                    i.Id,
                    i.InvoiceNumber,
                    i.InvoiceDate,
                    i.GrandTotal,
                    i.Status,
                    orderNumber = i.Order.OrderNumber,
                    orderId = i.OrderId
                })
                .ToListAsync();

            return Ok(invoices);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching user invoices");
            return StatusCode(500, new { message = "Error fetching invoices" });
        }
    }

    private int GetUserIdFromToken()
    {
        var userIdClaim = User.FindFirst("userId")?.Value
            ?? User.FindFirst("sub")?.Value
            ?? User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

        if (int.TryParse(userIdClaim, out int userId))
        {
            return userId;
        }

        return 0;
    }

    private object MapInvoiceToDto(LikkiAPI.Models.Invoice invoice)
    {
        return new
        {
            invoice.Id,
            invoice.InvoiceNumber,
            invoice.OrderId,
            orderNumber = invoice.Order?.OrderNumber,

            // Seller
            invoice.SellerName,
            invoice.SellerAddress,
            invoice.SellerGstin,
            invoice.SellerPan,

            // Buyer
            invoice.BuyerName,
            invoice.BuyerAddress,
            invoice.BuyerPhone,
            invoice.BuyerEmail,
            invoice.BuyerGstin,

            // Amounts
            invoice.Subtotal,
            invoice.CgstAmount,
            invoice.SgstAmount,
            invoice.IgstAmount,
            invoice.TotalTax,
            invoice.GrandTotal,
            invoice.GstRate,
            invoice.HsnCode,

            // Payment
            invoice.PaymentMethod,
            invoice.PaymentTransactionId,
            invoice.PaymentDate,

            // Meta
            invoice.Status,
            invoice.InvoiceDate,
            invoice.CreatedAt,

            // Items
            items = invoice.Order?.Items?.Select(i => new
            {
                productName = i.Product?.Name,
                i.Quantity,
                i.UnitPrice,
                i.Subtotal,
                i.SelectedCombo,
                i.SelectedQuantityStems
            })
        };
    }
}
