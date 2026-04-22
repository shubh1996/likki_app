namespace LikkiAPI.DTOs;

public class CreateOrderRequest2
{
    public decimal Amount { get; set; }
    public string? Receipt { get; set; }
}

public class CreateOrderResponse
{
    public bool Success { get; set; }
    public string? OrderRef { get; set; }
    public decimal Amount { get; set; }
    public string? Message { get; set; }
}

public class ConfirmOrderRequest
{
    public string? OrderRef { get; set; }
    public decimal Amount { get; set; }
    public string? DeliveryAddress { get; set; }
    public string? Notes { get; set; }
    public List<ConfirmOrderItem> Items { get; set; } = new();
}

public class ConfirmOrderItem
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public string? SelectedCombo { get; set; }
    public int? SelectedQuantityStems { get; set; }
    public decimal UnitPrice { get; set; }
}

public class ConfirmOrderResponse
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public string? OrderNumber { get; set; }
    public int? DbOrderId { get; set; }
}

public class BackfillOrderRequest
{
    public string AdminSecret { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public decimal Amount { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public bool PlasticFree { get; set; }
    public string OrderRef { get; set; } = string.Empty;
    public DateTime? CreatedAt { get; set; }
}
