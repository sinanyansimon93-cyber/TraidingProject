using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Services.Interfaces;
using Services.Services;
using System.Text;
using TraidingProject.DAL;
using TraidingProject.DAL.Entities;

var builder = WebApplication.CreateBuilder(args);

// Validate required secrets at startup
var jwtKey = builder.Configuration["Jwt:Key"];
if (string.IsNullOrWhiteSpace(jwtKey))
    throw new InvalidOperationException("Jwt:Key is not configured. Set it via environment variable or user secrets.");

var adminCode = builder.Configuration["AdminRegistrationCode"];
if (string.IsNullOrWhiteSpace(adminCode))
    throw new InvalidOperationException("AdminRegistrationCode is not configured.");

builder.Services.AddSwaggerGen();

// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// JWT Auth
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
});

// Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITradeService, TradeService>();
builder.Services.AddControllers();

// CORS — restrict to configured origins
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddPolicy("AllowConfigured",
    p => p.WithOrigins(allowedOrigins).AllowAnyMethod().AllowAnyHeader()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
    if (!db.Users.Any(u => u.Role == "Admin"))
    {
        var defaultAdminPassword = builder.Configuration["DefaultAdminPassword"] ?? "ChangeMe@Immediately1";
        db.Users.Add(new User
        {
            Username = "admin",
            Email = "admin@trading.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(defaultAdminPassword),
            Role = "Admin",
            Balance = 0
        });
        db.SaveChanges();
    }
}

app.UseSwagger();
app.UseSwaggerUI();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseCors("AllowConfigured");

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
