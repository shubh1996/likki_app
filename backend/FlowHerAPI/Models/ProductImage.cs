namespace LikkiAPI.Models;

public class ProductImage
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    /// <summary>
    /// Cloudinary public ID for the image (not the full URL)
    /// Full URL can be constructed client-side or via API
    /// </summary>
    public string CloudinaryPublicId { get; set; } = string.Empty;
    public int Order { get; set; }
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    public Product Product { get; set; } = null!;
}
