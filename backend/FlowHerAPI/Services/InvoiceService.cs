using LikkiAPI.Data;
using LikkiAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LikkiAPI.Services;

public interface IInvoiceService
{
    Task<Invoice> GenerateInvoiceAsync(int orderId);
    Task<Invoice?> GetInvoiceByOrderIdAsync(int orderId);
    Task<Invoice?> GetInvoiceByNumberAsync(string invoiceNumber);
    Task<string> GenerateInvoiceHtmlAsync(int invoiceId);
}

public class InvoiceService : IInvoiceService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<InvoiceService> _logger;

    private const string CompanyName = "Likki App";
    private const string CompanyAddress = "";

    public InvoiceService(
        ApplicationDbContext context,
        ILogger<InvoiceService> logger,
        IConfiguration _)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<Invoice> GenerateInvoiceAsync(int orderId)
    {
        var existingInvoice = await _context.Invoices
            .FirstOrDefaultAsync(i => i.OrderId == orderId);

        if (existingInvoice != null)
            return existingInvoice;

        var order = await _context.Orders
            .Include(o => o.User)
            .Include(o => o.Items)
                .ThenInclude(i => i.Product)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null)
            throw new ArgumentException($"Order {orderId} not found");

        var invoiceNumber = await GenerateInvoiceNumberAsync();
        var subtotal = order.TotalAmount;

        var invoice = new Invoice
        {
            OrderId = orderId,
            InvoiceNumber = invoiceNumber,

            SellerName = CompanyName,
            SellerAddress = CompanyAddress,
            SellerGstin = "",
            SellerPan = "",
            SellerStateCode = "",

            BuyerName = order.User.FullName ?? order.User.Username ?? "Customer",
            BuyerAddress = order.DeliveryAddress ?? "",
            BuyerPhone = order.User.Phone ?? "",
            BuyerEmail = order.User.Email,

            PlaceOfSupply = "",
            PlaceOfSupplyCode = "",
            IsInterState = false,

            Subtotal = subtotal,
            CgstAmount = 0,
            SgstAmount = 0,
            IgstAmount = 0,
            TotalTax = 0,
            GrandTotal = subtotal,
            GstRate = 0,
            HsnCode = "",

            PaymentMethod = order.Payment?.Method ?? "Online",
            PaymentTransactionId = order.Payment?.TransactionId,
            PaymentDate = order.Payment?.CreatedAt,

            Status = "generated",
            InvoiceDate = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow
        };

        _context.Invoices.Add(invoice);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Generated receipt {InvoiceNumber} for order {OrderId}", invoiceNumber, orderId);
        return invoice;
    }

    public async Task<Invoice?> GetInvoiceByOrderIdAsync(int orderId)
    {
        return await _context.Invoices
            .Include(i => i.Order)
                .ThenInclude(o => o.Items)
                    .ThenInclude(i => i.Product)
            .Include(i => i.Order.User)
            .FirstOrDefaultAsync(i => i.OrderId == orderId);
    }

    public async Task<Invoice?> GetInvoiceByNumberAsync(string invoiceNumber)
    {
        return await _context.Invoices
            .Include(i => i.Order)
                .ThenInclude(o => o.Items)
                    .ThenInclude(i => i.Product)
            .Include(i => i.Order.User)
            .FirstOrDefaultAsync(i => i.InvoiceNumber == invoiceNumber);
    }

    public async Task<string> GenerateInvoiceHtmlAsync(int invoiceId)
    {
        var invoice = await _context.Invoices
            .Include(i => i.Order)
                .ThenInclude(o => o.Items)
                    .ThenInclude(i => i.Product)
            .Include(i => i.Order.User)
            .FirstOrDefaultAsync(i => i.Id == invoiceId);

        if (invoice == null)
            throw new ArgumentException($"Invoice {invoiceId} not found");

        var itemsHtml = string.Join("\n", invoice.Order.Items.Select((item, index) => $@"
            <tr>
                <td>{index + 1}</td>
                <td>{item.Product.Name}{(!string.IsNullOrEmpty(item.SelectedCombo) ? $"<br/><small style='color:#666;'>+ {item.SelectedCombo}</small>" : "")}</td>
                <td>{item.Quantity}</td>
                <td>₹{item.UnitPrice:N2}</td>
                <td>₹{item.Subtotal:N2}</td>
            </tr>"));

        var html = $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>Receipt {invoice.InvoiceNumber}</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{ font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; color: #333; background: #fff; }}
        .invoice {{ max-width: 700px; margin: 20px auto; padding: 30px; border: 1px solid #ddd; }}
        .header {{ display: flex; justify-content: space-between; border-bottom: 2px solid #2d5016; padding-bottom: 20px; margin-bottom: 20px; }}
        .company-info h1 {{ font-size: 28px; color: #2d5016; margin-bottom: 5px; }}
        .company-info p {{ font-size: 12px; color: #666; }}
        .receipt-title {{ text-align: right; }}
        .receipt-title h2 {{ font-size: 22px; color: #2d5016; border: 2px solid #2d5016; padding: 8px 16px; display: inline-block; }}
        .receipt-title p {{ font-size: 12px; color: #666; margin-top: 8px; }}
        .details {{ display: flex; justify-content: space-between; margin-bottom: 25px; }}
        .details-box {{ width: 48%; padding: 15px; background: #f9fafb; border-radius: 5px; border-left: 3px solid #2d5016; }}
        .details-box h3 {{ font-size: 11px; color: #888; text-transform: uppercase; margin-bottom: 10px; }}
        .details-box p {{ margin: 4px 0; font-size: 13px; }}
        table {{ width: 100%; border-collapse: collapse; margin: 20px 0; }}
        th {{ background: #2d5016; color: white; padding: 12px 8px; text-align: left; font-size: 11px; text-transform: uppercase; }}
        td {{ padding: 12px 8px; border-bottom: 1px solid #eee; font-size: 13px; }}
        .totals {{ margin-left: auto; width: 260px; margin-top: 20px; }}
        .totals table {{ margin: 0; border: 1px solid #ddd; }}
        .totals td {{ border: none; padding: 10px 12px; border-bottom: 1px solid #eee; }}
        .totals tr:last-child {{ font-weight: bold; font-size: 16px; background: #2d5016; color: white; }}
        .totals tr:last-child td {{ border: none; }}
        .footer {{ margin-top: 40px; padding-top: 20px; border-top: 2px solid #2d5016; text-align: center; }}
        .footer p {{ font-size: 12px; color: #666; margin: 5px 0; }}
        @media print {{ .no-print {{ display: none; }} }}
    </style>
</head>
<body>
    <div class='invoice'>
        <div class='header'>
            <div class='company-info'>
                <h1>Likki App</h1>
                <p>contact@likki.app</p>
            </div>
            <div class='receipt-title'>
                <h2>RECEIPT</h2>
                <p><strong>Receipt #:</strong> {invoice.InvoiceNumber}</p>
                <p><strong>Date:</strong> {invoice.InvoiceDate:dd MMM yyyy}</p>
                <p><strong>Order #:</strong> {invoice.Order.OrderNumber}</p>
            </div>
        </div>

        <div class='details'>
            <div class='details-box'>
                <h3>Billed To</h3>
                <p><strong>{invoice.BuyerName}</strong></p>
                <p>{invoice.BuyerAddress.Replace("\n", "<br/>")}</p>
                <p>Phone: {invoice.BuyerPhone}</p>
                {(!string.IsNullOrEmpty(invoice.BuyerEmail) ? $"<p>Email: {invoice.BuyerEmail}</p>" : "")}
            </div>
            <div class='details-box'>
                <h3>Payment</h3>
                <p><strong>Method:</strong> {invoice.PaymentMethod}</p>
                {(!string.IsNullOrEmpty(invoice.PaymentTransactionId) ? $"<p><strong>Ref:</strong> {invoice.PaymentTransactionId}</p>" : "")}
                <p><strong>Status:</strong> <span style='color: #16a34a;'>Paid</span></p>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>{itemsHtml}</tbody>
        </table>

        <div class='totals'>
            <table>
                <tr>
                    <td>Total:</td>
                    <td style='text-align: right;'>₹{invoice.GrandTotal:N2}</td>
                </tr>
            </table>
        </div>

        <div class='footer'>
            <p><strong>Thank you for your order!</strong></p>
            <p>For queries, contact us at contact@likki.app</p>
            <p style='margin-top: 10px; font-size: 10px; color: #999;'>This is a computer-generated receipt.</p>
        </div>
    </div>

    <div class='no-print' style='text-align: center; margin: 20px;'>
        <button onclick='window.print()' style='padding: 12px 40px; background: #2d5016; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;'>
            Print Receipt
        </button>
    </div>
</body>
</html>";

        return html;
    }

    private async Task<string> GenerateInvoiceNumberAsync()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"RCP-{year}-";

        var lastInvoice = await _context.Invoices
            .Where(i => i.InvoiceNumber.StartsWith(prefix))
            .OrderByDescending(i => i.InvoiceNumber)
            .FirstOrDefaultAsync();

        int nextNumber = 1;
        if (lastInvoice != null)
        {
            var lastNumberStr = lastInvoice.InvoiceNumber.Replace(prefix, "");
            if (int.TryParse(lastNumberStr, out int lastNumber))
                nextNumber = lastNumber + 1;
        }

        return $"{prefix}{nextNumber:D6}";
    }
}
