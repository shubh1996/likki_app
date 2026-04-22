namespace LikkiAPI.Models;

public class Invoice
{
    public int Id { get; set; }
    public int OrderId { get; set; }

    public string InvoiceNumber { get; set; } = string.Empty;

    public string SellerName { get; set; } = "Likki App";
    public string SellerAddress { get; set; } = string.Empty;
    public string? SellerGstin { get; set; }
    public string? SellerPan { get; set; }
    public string SellerStateCode { get; set; } = string.Empty;

    public string BuyerName { get; set; } = string.Empty;
    public string BuyerAddress { get; set; } = string.Empty;
    public string BuyerPhone { get; set; } = string.Empty;
    public string? BuyerEmail { get; set; }
    public string? BuyerGstin { get; set; }
    public string? BuyerStateCode { get; set; }

    public string PlaceOfSupply { get; set; } = string.Empty;
    public string PlaceOfSupplyCode { get; set; } = string.Empty;
    public bool IsInterState { get; set; } = false;

    public decimal Subtotal { get; set; }
    public decimal CgstAmount { get; set; }
    public decimal SgstAmount { get; set; }
    public decimal IgstAmount { get; set; }
    public decimal TotalTax { get; set; }
    public decimal GrandTotal { get; set; }

    public decimal GstRate { get; set; } = 0;
    public string? HsnCode { get; set; }

    public string PaymentMethod { get; set; } = string.Empty;
    public string? PaymentTransactionId { get; set; }
    public DateTime? PaymentDate { get; set; }

    public string Status { get; set; } = "generated";

    public DateTime InvoiceDate { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Order Order { get; set; } = null!;
}
