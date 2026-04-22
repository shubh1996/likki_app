using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using LikkiAPI.Data;
using LikkiAPI.Services;
using LikkiAPI;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure Database
var connectionString = Environment.GetEnvironmentVariable("DATABASE_URL") 
    ?? builder.Configuration.GetConnectionString("DefaultConnection");

if (builder.Environment.IsDevelopment())
{
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseSqlite(connectionString));
}
else
{
    var connString = connectionString;
    if (!string.IsNullOrEmpty(connString) && connString.StartsWith("postgres"))
    {
        try {
            var databaseUri = new Uri(connString);
            var userInfo = databaseUri.UserInfo.Split(':');
            var builder2 = new Npgsql.NpgsqlConnectionStringBuilder
            {
                Host = databaseUri.Host,
                Port = databaseUri.Port > 0 ? databaseUri.Port : 5432,
                Username = userInfo[0],
                Password = userInfo.Length > 1 ? userInfo[1] : "",
                Database = databaseUri.AbsolutePath.TrimStart('/'),
                SslMode = Npgsql.SslMode.Require,
                TrustServerCertificate = true,
                IncludeErrorDetail = true
            };
            connString = builder2.ToString();
        } catch { /* if already a conn string, keep it */ }
    }
    
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseNpgsql(connString));
}

// JWT & Services
var jwtKey = builder.Configuration["Jwt:Key"] ?? "Initial_Default_Key_For_Seed_Only_Change_In_Prod";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "LikkiAPI";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "LikkiApp";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IImageService, CloudinaryImageService>();
builder.Services.AddScoped<IOtpService, OtpService>();
builder.Services.AddScoped<ISmsService, TwilioSmsService>();
builder.Services.AddScoped<IInvoiceService, InvoiceService>();
builder.Services.AddScoped<IEmailService, EmailService>();

// CORS configuration - read extra origins from env var
var extraOrigins = builder.Configuration["CorsOrigins"]?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) ?? Array.Empty<string>();
var allOrigins = new List<string>
{
    "https://www.likki.app",
    "https://likki.app",
    "http://www.likki.app",
    "http://likki.app",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5230"
};
allOrigins.AddRange(extraOrigins);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy
            .WithOrigins(allOrigins.ToArray())
            .AllowAnyMethod()
            .AllowAnyHeader()
            .WithExposedHeaders("Authorization", "Content-Type", "X-Total-Count");
    });
    
    // Fallback policy for development/testing
    options.AddPolicy("DevelopmentPolicy", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader()
            .WithExposedHeaders("Authorization", "Content-Type", "X-Total-Count");
    });
});

var app = builder.Build();

// Ensure wwwroot and images directory exist at startup
var wwwrootPath = Path.Combine(app.Environment.ContentRootPath, "wwwroot");
var imagesPath = Path.Combine(wwwrootPath, "images");
try {
    if (!Directory.Exists(wwwrootPath)) Directory.CreateDirectory(wwwrootPath);
    if (!Directory.Exists(imagesPath)) Directory.CreateDirectory(imagesPath);
} catch (Exception ex) {
    Console.WriteLine($"Warning: Could not create directories: {ex.Message}");
}

// Health Check
app.MapGet("/health", async (ApplicationDbContext db) => {
    try {
        var canConnect = await db.Database.CanConnectAsync();
        return Results.Ok(new { Status = "Healthy", Database = canConnect ? "Connected" : "Disconnected" });
    } catch (Exception ex) {
        return Results.Problem($"Database connection failed: {ex.Message}");
    }
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    // Use permissive CORS in development
    app.UseCors("DevelopmentPolicy");
}
else
{
    // Use restricted CORS in production
    app.UseCors("AllowAll");
}

// Add custom middleware to ensure CORS headers are always present
app.Use(async (context, next) =>
{
    var origin = context.Request.Headers["Origin"].ToString();
    if (!string.IsNullOrEmpty(origin))
    {
        var allowedOrigins = new[] 
        { 
            "https://www.likki.app", 
            "https://likki.app",
            "http://www.likki.app",
            "http://likki.app",
            "http://localhost:3000", 
            "http://localhost:5173", 
            "http://localhost:5230"
        };
        
        if (allowedOrigins.Contains(origin) || app.Environment.IsDevelopment())
        {
            context.Response.Headers.Add("Access-Control-Allow-Origin", origin);
            context.Response.Headers.Add("Access-Control-Allow-Credentials", "true");
            context.Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
            context.Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
            context.Response.Headers.Add("Access-Control-Expose-Headers", "Authorization, Content-Type, X-Total-Count");
            
            if (context.Request.Method == "OPTIONS")
            {
                context.Response.StatusCode = 204;
                return;
            }
        }
    }
    
    try
    {
        await next();
    }
    catch (Exception ex)
    {
        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsync($"{{\"error\":\"{ex.Message.Replace("\"", "\\\"")}\"}}");
    }
});

app.UseHttpsRedirection();
app.UseStaticFiles(); // Serve files from wwwroot
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Database Initialization & Seeding
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    
    try
    {
        logger.LogInformation("=== DATABASE INITIALIZATION START ===");
        var context = services.GetRequiredService<ApplicationDbContext>();
        
        // Create schema - EnsureCreated handles both SQLite and PostgreSQL properly
        bool created = context.Database.EnsureCreated();
        logger.LogInformation($"Database schema {(created ? "created" : "already exists")}");
        
        // Now seed data
        DbInitializer.Initialize(services);
        
        logger.LogInformation("=== DATABASE INITIALIZATION COMPLETE ===");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Database initialization error");
    }
}

app.Run();
