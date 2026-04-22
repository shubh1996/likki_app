namespace LikkiAPI.Models;

public class Payment
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    
    public string Status { get; set; } = "pending";  // pending, success, failed, refunded
    public string? Method { get; set; }  // razorpay, stripe, card, upi, etc.
    
    // Payment provider details
    public string? TransactionId { get; set; }  // Provider's transaction ID
    public string? ReceiptNumber { get; set; }
    
    // Refund info (if applicable)
    public decimal RefundedAmount { get; set; } = 0;
    public DateTime? RefundedAt { get; set; }
    public string? RefundReason { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Order Order { get; set; } = null!;
}
