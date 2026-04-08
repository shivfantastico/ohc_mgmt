using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OHCSystem.DTO;
using OHCSystem.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
// Swagger
builder.Services.AddSwaggerGen();
builder.Services.AddOpenApi();

builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("Smtp"));




// DbContext (MySQL)
builder.Services.AddDbContext<OhcContext>(options =>
    options.UseMySql(
        builder.Configuration.GetConnectionString("DbConnection"),
        ServerVersion.AutoDetect(
            builder.Configuration.GetConnectionString("DbConnection"))));


// CORS (React)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
        policy
            .WithOrigins("http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod());
});


// JWT Authentication (ONLY ONCE)
var jwtKey = "THIS_IS_A_VERY_LONG_SECRET_KEY_32_CHARS_MIN";
var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = "MyApp",
        ValidAudience = "MyApp",
        IssuerSigningKey = new SymmetricSecurityKey(keyBytes)
    };
});

builder.Services.AddAuthorization();

// ================= APP =================

var app = builder.Build();

// Configure the HTTP request pipeline.
// Swagger
if (app.Environment.IsDevelopment())
{
    //app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Auto migrate DB
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<OhcContext>();
    db.Database.Migrate();
}

// Middlewares (ORDER MATTERS)
app.UseCors("AllowReact");

app.UseHttpsRedirection();

app.UseAuthentication(); // MUST be before Authorization

app.UseAuthorization();

app.MapControllers();

app.Run();
