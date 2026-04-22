using CloudinaryDotNet;
using CloudinaryDotNet.Actions;

namespace LikkiAPI.Services;

public interface IImageService
{
    Task<string> UploadImageAsync(IFormFile file, string folder = "flowher");
    Task<bool> DeleteImageAsync(string publicId);
    string GetImageUrl(string publicId, int width = 800, int height = 800);
}

public class CloudinaryImageService : IImageService
{
    private readonly Cloudinary? _cloudinary;
    private readonly ILogger<CloudinaryImageService> _logger;

    public CloudinaryImageService(IConfiguration configuration, ILogger<CloudinaryImageService> logger)
    {
        _logger = logger;

        var cloudName = configuration["Cloudinary:CloudName"];
        var apiKey = configuration["Cloudinary:ApiKey"];
        var apiSecret = configuration["Cloudinary:ApiSecret"];

        if (!string.IsNullOrEmpty(cloudName) && !string.IsNullOrEmpty(apiKey) && !string.IsNullOrEmpty(apiSecret))
        {
            var account = new Account(cloudName, apiKey, apiSecret);
            _cloudinary = new Cloudinary(account);
        }
        else
        {
            _logger.LogWarning("Cloudinary credentials not configured. Image upload/delete will be unavailable.");
        }
    }

    private void EnsureCloudinaryConfigured()
    {
        if (_cloudinary == null)
            throw new InvalidOperationException("Cloudinary credentials not configured.");
    }

    public async Task<string> UploadImageAsync(IFormFile file, string folder = "likki")
    {
        EnsureCloudinaryConfigured();
        if (file == null || file.Length == 0)
            throw new ArgumentException("File is empty");

        // Validate file size (5MB max)
        if (file.Length > 5 * 1024 * 1024)
            throw new ArgumentException("File size exceeds 5MB limit");

        // Validate file type
        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowedExtensions.Contains(extension))
            throw new ArgumentException($"File type {extension} not allowed. Allowed: jpg, jpeg, png, gif, webp");

        try
        {
            using (var stream = file.OpenReadStream())
            {
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Folder = folder,
                    PublicId = $"{Guid.NewGuid()}_{Path.GetFileNameWithoutExtension(file.FileName)}",
                    Overwrite = false
                };

                var uploadResult = await _cloudinary!.UploadAsync(uploadParams);

                if (uploadResult.Error != null)
                {
                    _logger.LogError($"Cloudinary upload error: {uploadResult.Error.Message}");
                    throw new Exception($"Image upload failed: {uploadResult.Error.Message}");
                }

                _logger.LogInformation($"Image uploaded successfully: {uploadResult.PublicId}");
                return uploadResult.PublicId;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image to Cloudinary");
            throw;
        }
    }

    public async Task<bool> DeleteImageAsync(string publicId)
    {
        if (string.IsNullOrEmpty(publicId))
            return false;

        EnsureCloudinaryConfigured();
        try
        {
            var deleteParams = new DeletionParams(publicId);
            var result = await _cloudinary!.DestroyAsync(deleteParams);

            if (result.Error != null)
            {
                _logger.LogWarning($"Failed to delete image {publicId}: {result.Error.Message}");
                return false;
            }

            _logger.LogInformation($"Image deleted successfully: {publicId}");
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error deleting image {publicId} from Cloudinary");
            return false;
        }
    }

    public string GetImageUrl(string publicId, int width = 800, int height = 800)
    {
        if (string.IsNullOrEmpty(publicId))
            return string.Empty;

        try
        {
            // If it starts with http, it's a direct URL (like Unsplash), return as-is
            if (publicId.StartsWith("http", StringComparison.OrdinalIgnoreCase))
                return publicId;

            // If it's marked as unsplash, return the URL directly
            if (publicId.StartsWith("unsplash/", StringComparison.OrdinalIgnoreCase))
            {
                // Extract the URL part if stored with prefix
                var parts = publicId.Split('|');
                if (parts.Length > 1)
                    return parts[1]; // Return the URL part
                // Otherwise, try to return it as-is and hope it's a URL
                return publicId.Replace("unsplash/", "https://images.unsplash.com/");
            }

            if (_cloudinary == null) return string.Empty;
            // For Cloudinary IDs, build the transformation URL
            var url = _cloudinary.Api.UrlImgUp
                .Transform(new Transformation()
                    .Width(width)
                    .Height(height)
                    .Crop("limit")
                    .Quality("auto"))
                .BuildUrl(publicId);

            return url;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error generating image URL for {publicId}");
            return string.Empty;
        }
    }
}
