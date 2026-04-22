namespace LikkiAPI.Models;

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;  // e.g., "ORD-2026-001234"
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "pending";  // pending, processing, packed, shipped, delivered, cancelled
    public string? Notes { get; set; }
    public string? DeliveryAddress { get; set; }
    
    // Delivery details
    public DateTime? ShippedAt { get; set; }
    public DateTime? DeliveredAt { get; set; }
    public string? TrackingNumber { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    public Payment? Payment { get; set; }
}
