using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using FluentValidation;

using Beylerbeyi.Infrastructure;
using BeylerbeyiAPI.Swagger;
using Beylerbeyi.Domain;
using Beylerbeyi.Infrastructure.Helpers;
using Microsoft.AspNetCore.Components.Forms.Mapping;
using Beylerbeyi.Application.Interfaces;
using Beylerbeyi.Application.Services;
using Beylerbeyi.Infrastructure.Repositories;
using BeylerbeyiAPI.Filters;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(options =>
{
    options.Filters.Add<ValidationFilter>();
});

builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IDamageReportService, DamageReportService>();
builder.Services.AddScoped<ICartService, CartService>();
builder.Services.AddScoped<IPasswordHasher, PasswordHasher>();
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

// Register all FluentValidation validators from the Application assembly
builder.Services.AddValidatorsFromAssembly(typeof(Beylerbeyi.Application.Validators.LoginRequestValidator).Assembly);


builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.OperationFilter<FormFileOperationFilter>();

    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Version = "v1",
        Title = "Beylerbeyi B2B API",
        Description = "Beylerbeyi B2B Uygulaması için API Dokümantasyonu"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "JWT Yetkilendirmesi için header olarak 'Bearer [token]' formatında giriş yapın.\n\nÖrnek: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy => policy
                        .SetIsOriginAllowed(_ => true)
                        .AllowAnyMethod()
                        .AllowAnyHeader()
                        .AllowCredentials());

});

var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key appsettings.json icinde tanimli olmali.");
var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,

            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = signingKey,
            ClockSkew = TimeSpan.Zero
        };
    });

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Beylerbeyi B2B API v1");
        options.RoutePrefix = "swagger";
    });
}

// app.UseHttpsRedirection(); // dev ortamında HTTPS port tespiti sorun yaratabiliyor

app.UseCors("AllowReactApp");
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapFallbackToFile("/index.html");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Veritabanının hazır olmasını bekleyen ve migration uygulayan döngü
    int retryCount = 10;
    while (retryCount > 0)
    {
        try
        {
            db.Database.Migrate();
            break;
        }
        catch (Exception ex)
        {
            retryCount--;
            Console.WriteLine($"[DB Connection Retry] Veritabanına bağlanılamadı. Kalan deneme: {retryCount}. Hata: {ex.Message}");
            if (retryCount == 0) throw;
            System.Threading.Thread.Sleep(3000); // 3 saniye bekle
        }
    }

    // Seed default branches
    if (!db.Branches.Any())
    {
        db.Branches.AddRange(
            new Branch { Code = "B001", Name = "Beylerbeyi Merkez" },
            new Branch { Code = "B002", Name = "Üsküdar Şubesi" },
            new Branch { Code = "B003", Name = "Kadıköy Şubesi" },
            new Branch { Code = "B004", Name = "Beşiktaş Şubesi" }
        );
        db.SaveChanges();
    }

    if (!db.Users.Any())
    {
        db.Users.Add(new User
        {
            Username = "rabia",
            Email = "rabia@gmail.com",
            PasswordHash = new PasswordHasher().HashPassword("123456"),
            FirstName = "Rabia",
            LastName = "Öztürk",
            PhoneNumber = "05000000000",
            BranchCode = "B001",
            Role = "Admin"
        });
        db.SaveChanges();
    }
    else
    {
        var existingRabia = db.Users.FirstOrDefault(u => u.Username == "rabia");
        if (existingRabia != null && (string.IsNullOrEmpty(existingRabia.FirstName) || existingRabia.PhoneNumber == "Rabia"))
        {
            existingRabia.FirstName = "Rabia";
            existingRabia.LastName = "Öztürk";
            existingRabia.PhoneNumber = "05000000000";
            existingRabia.BranchCode = "B001";
            db.SaveChanges();
        }
    }

    if (!db.Products.Any())
    {
        db.Products.AddRange(
            new Product { Name = "Sütlü Profiterol Porsiyon", Category = "Profiterol", ExtraId = 1, Price = 120, Stock = 500, Description = "Klasik profiterol hamuru, özel pastacı kreması ve bitter çikolata sosu ile.", Unit = "Porsiyon", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417646.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Profiterol 1 KG", Category = "Profiterol", ExtraId = 2, Price = 650, Stock = 100, Description = "1 KG'lık özel paketinde klasik profiterol.", Unit = "Adet", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417646.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Ekler Porsiyon", Category = "Ekler", ExtraId = 3, Price = 110, Stock = 400, Description = "Taze krema dolgulu çikolatalı ekler (4 adet).", Unit = "Porsiyon", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417652.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Ekler 1 KG", Category = "Ekler", ExtraId = 4, Price = 550, Stock = 80, Description = "1 KG'lık kutuda taze ekler.", Unit = "Adet", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417652.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Sütlaç", Category = "Sütlü Tatlılar", ExtraId = 5, Price = 90, Stock = 300, Description = "Fırınlanmış anne sütlacı.", Unit = "Adet", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417666.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Keşkül", Category = "Sütlü Tatlılar", ExtraId = 6, Price = 95, Stock = 250, Description = "Geleneksel bademli keşkül.", Unit = "Adet", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417665.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Kazandibi", Category = "Sütlü Tatlılar", ExtraId = 7, Price = 100, Stock = 200, Description = "Kızarmış üstüyle nefis kazandibi.", Unit = "Porsiyon", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417655.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Triliçe (Karamelli)", Category = "Triliçe", ExtraId = 8, Price = 115, Stock = 150, Description = "Özel süt karışımı ve karamel sosuyla Balkan tatlısı.", Unit = "Dilim", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/47417671.jpg?width=1200&height=1200&quality=45" },
            new Product { Name = "Limonata (1 L)", Category = "İçecekler", ExtraId = 9, Price = 80, Stock = 500, Description = "Ev yapımı taze limonata.", Unit = "Şişe", ImageUrl = "https://images.deliveryhero.io/image/fd-tr/Products/48364843.jpg?width=1200&height=1200&quality=45" }
        );
        db.SaveChanges();
    }
}

app.Run();


