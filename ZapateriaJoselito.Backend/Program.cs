using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using ZapateriaJoselito.Backend.Data;

var builder = WebApplication.CreateBuilder(args);

// 1. Configurar MySQL
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

// 2. Configurar CORS (Vital para que React se comunique con .NET)
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirReact",
        policy => policy.WithOrigins("http://localhost:5173") // Puerto por defecto de Vite
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Usar CORS
app.UseCors("PermitirReact");

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();
app.MapControllers();
app.Run();