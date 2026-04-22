namespace LikkiAPI.Models;

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int ProductId { get; set; }
    
    // Selected options
    public int Quantity { get; set; }
    public string? SelectedCombo { get; set; }  // e.g., "Gift Wrap"
    public int? SelectedQuantityStems { get; set; }  // e.g., 24 stems
    
    // Pricing snapshot at time of order
    public decimal UnitPrice { get; set; }
    public decimal Subtotal { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
