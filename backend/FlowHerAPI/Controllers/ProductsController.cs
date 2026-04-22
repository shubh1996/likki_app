using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LikkiAPI.Data;
using LikkiAPI.DTOs;
using LikkiAPI.Models;
using LikkiAPI.Services;

namespace LikkiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IImageService _imageService;
    private readonly ILogger<ProductsController> _logger;

    public ProductsController(ApplicationDbContext context, IImageService imageService, ILogger<ProductsController> logger)
    {
        _context = context;
        _imageService = imageService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts()
    {
        var products = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.ComboOptions)
            .Include(p => p.QuantityOptions)
            .ToListAsync();

        var productDtos = products.Select(p => new ProductDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            BasePrice = p.BasePrice,
            Images = p.Images.OrderBy(i => i.Order).Select(i => 
            {
                // Return full Cloudinary URL or legacy URL if available
                if (!string.IsNullOrEmpty(i.CloudinaryPublicId))
                {
                    return _imageService.GetImageUrl(i.CloudinaryPublicId);
                }
                // Fallback for legacy base64 images (backward compatibility)
                return i.CloudinaryPublicId.StartsWith("data:") ? i.CloudinaryPublicId : string.Empty;
            }).Where(url => !string.IsNullOrEmpty(url)).ToList(),
            Category = p.Category,
            EcoFriendly = p.EcoFriendly,
            SustainabilityInfo = p.SustainabilityInfo,
            ComboOptions = p.ComboOptions.Select(c => new ComboOptionDto
            {
                Id = c.Id.ToString(),
                Name = c.Name,
                Price = c.Price,
                Image = c.ImageUrl,
                Category = c.Category
            }).ToList(),
            QuantityOptions = p.QuantityOptions.Select(q => new QuantityOptionDto
            {
                Stems = q.Stems,
                PriceModifier = q.PriceModifier
            }).ToList(),
            InStock = p.InStock
        }).ToList();

        return Ok(productDtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProductDto>> GetProduct(int id)
    {
        var product = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.ComboOptions)
            .Include(p => p.QuantityOptions)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
            return NotFound();

        var productDto = new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            BasePrice = product.BasePrice,
            Images = product.Images.OrderBy(i => i.Order).Select(i => 
            {
                if (!string.IsNullOrEmpty(i.CloudinaryPublicId))
                {
                    return _imageService.GetImageUrl(i.CloudinaryPublicId);
                }
                return i.CloudinaryPublicId.StartsWith("data:") ? i.CloudinaryPublicId : string.Empty;
            }).Where(url => !string.IsNullOrEmpty(url)).ToList(),
            Category = product.Category,
            EcoFriendly = product.EcoFriendly,
            SustainabilityInfo = product.SustainabilityInfo,
            ComboOptions = product.ComboOptions.Select(c => new ComboOptionDto
            {
                Id = c.Id.ToString(),
                Name = c.Name,
                Price = c.Price,
                Image = c.ImageUrl,
                Category = c.Category
            }).ToList(),
            QuantityOptions = product.QuantityOptions.Select(q => new QuantityOptionDto
            {
                Stems = q.Stems,
                PriceModifier = q.PriceModifier
            }).ToList(),
            InStock = product.InStock
        };

        return Ok(productDto);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductRequest request)
    {
        var product = new Product
        {
            Name = request.Name,
            Description = request.Description,
            BasePrice = request.BasePrice,
            Category = request.Category,
            EcoFriendly = request.EcoFriendly,
            SustainabilityInfo = request.SustainabilityInfo,
            InStock = request.InStock,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        foreach (var combo in request.ComboOptions)
        {
            _context.ComboOptions.Add(new ComboOption
            {
                ProductId = product.Id,
                Name = combo.Name,
                Price = combo.Price,
                ImageUrl = combo.Image,
                Category = combo.Category
            });
        }

        foreach (var quantity in request.QuantityOptions)
        {
            _context.QuantityOptions.Add(new QuantityOption
            {
                ProductId = product.Id,
                Stems = quantity.Stems,
                PriceModifier = quantity.PriceModifier
            });
        }

        await _context.SaveChangesAsync();

        var createdProduct = await _context.Products
            .Include(p => p.Images)
            .Include(p => p.ComboOptions)
            .Include(p => p.QuantityOptions)
            .FirstAsync(p => p.Id == product.Id);

        var productDto = new ProductDto
        {
            Id = createdProduct.Id,
            Name = createdProduct.Name,
            Description = createdProduct.Description,
            BasePrice = createdProduct.BasePrice,
            Images = createdProduct.Images.OrderBy(i => i.Order).Select(i => _imageService.GetImageUrl(i.CloudinaryPublicId)).ToList(),
            Category = createdProduct.Category,
            EcoFriendly = createdProduct.EcoFriendly,
            SustainabilityInfo = createdProduct.SustainabilityInfo,
            ComboOptions = createdProduct.ComboOptions.Select(c => new ComboOptionDto
            {
                Id = c.Id.ToString(),
                Name = c.Name,
                Price = c.Price,
                Image = c.ImageUrl,
                Category = c.Category
            }).ToList(),
            QuantityOptions = createdProduct.QuantityOptions.Select(q => new QuantityOptionDto
            {
                Stems = q.Stems,
                PriceModifier = q.PriceModifier
            }).ToList(),
            InStock = createdProduct.InStock
        };

        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, productDto);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] CreateProductRequest request)
    {
        var product = await _context.Products
            .Include(p => p.ComboOptions)
            .Include(p => p.QuantityOptions)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (product == null)
            return NotFound();

        product.Name = request.Name;
        product.Description = request.Description;
        product.BasePrice = request.BasePrice;
        product.Category = request.Category;
        product.EcoFriendly = request.EcoFriendly;
        product.SustainabilityInfo = request.SustainabilityInfo;
        product.InStock = request.InStock;
        product.UpdatedAt = DateTime.UtcNow;

        _context.ComboOptions.RemoveRange(product.ComboOptions);
        foreach (var combo in request.ComboOptions)
        {
            _context.ComboOptions.Add(new ComboOption
            {
                ProductId = product.Id,
                Name = combo.Name,
                Price = combo.Price,
                ImageUrl = combo.Image,
                Category = combo.Category
            });
        }

        _context.QuantityOptions.RemoveRange(product.QuantityOptions);
        foreach (var quantity in request.QuantityOptions)
        {
            _context.QuantityOptions.Add(new QuantityOption
            {
                ProductId = product.Id,
                Stems = quantity.Stems,
                PriceModifier = quantity.PriceModifier
            });
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null)
            return NotFound();

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id}/images")]
    public async Task<IActionResult> UploadProductImage(int id, [FromForm] IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded" });

        var product = await _context.Products.FindAsync(id);
        if (product == null)
            return NotFound(new { message = $"Product {id} not found" });

        try 
        {
            // Upload to Cloudinary
            var publicId = await _imageService.UploadImageAsync(file, "flowher/products");

            // Get existing images count for ordering
            var existingImages = await _context.ProductImages
                .Where(i => i.ProductId == id)
                .ToListAsync();
            
            var maxOrder = existingImages.Any() ? existingImages.Max(i => i.Order) : -1;

            // Save public ID to database (not the full URL)
            var productImage = new ProductImage
            {
                ProductId = id,
                CloudinaryPublicId = publicId,
                Order = maxOrder + 1,
                UploadedAt = DateTime.UtcNow
            };

            _context.ProductImages.Add(productImage);
            await _context.SaveChangesAsync();

            // Return the full image URL
            var imageUrl = _imageService.GetImageUrl(publicId);
            _logger.LogInformation($"Image uploaded for product {id}: {publicId}");

            return Ok(new { imageUrl = imageUrl, publicId = publicId });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning($"Invalid file for product {id}: {ex.Message}");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error uploading image for product {id}");
            return StatusCode(500, new { message = "Image upload failed", details = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{productId}/images/{imageId}")]
    public async Task<IActionResult> DeleteProductImage(int productId, int imageId)
    {
        // First try to find by ID
        var image = await _context.ProductImages
            .FirstOrDefaultAsync(i => i.Id == imageId && i.ProductId == productId);

        // If not found by ID, try by index (Order field)
        if (image == null)
        {
            var images = await _context.ProductImages
                .Where(i => i.ProductId == productId)
                .OrderBy(i => i.Order)
                .ToListAsync();

            if (imageId >= 0 && imageId < images.Count)
            {
                image = images[imageId];
            }
        }

        if (image == null)
            return NotFound(new { message = "Image not found" });

        try
        {
            // Delete from Cloudinary
            if (!string.IsNullOrEmpty(image.CloudinaryPublicId))
            {
                await _imageService.DeleteImageAsync(image.CloudinaryPublicId);
            }

            // Remove from database
            _context.ProductImages.Remove(image);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"Image deleted: {image.CloudinaryPublicId}");
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error deleting image {imageId}");
            return StatusCode(500, new { message = "Failed to delete image", details = ex.Message });
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("{productId}/images")]
    public async Task<IActionResult> GetProductImages(int productId)
    {
        var product = await _context.Products.FindAsync(productId);
        if (product == null)
            return NotFound(new { message = "Product not found" });

        var dbImages = await _context.ProductImages
            .Where(i => i.ProductId == productId)
            .OrderBy(i => i.Order)
            .ToListAsync();

        var images = dbImages.Select(i => new
        {
            id = i.Id,
            url = _imageService.GetImageUrl(i.CloudinaryPublicId),
            order = i.Order
        }).ToList();

        return Ok(images);
    }
}
