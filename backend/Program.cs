using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using WorkplaceTasks.Api.Data;
using WorkplaceTasks.Api.Endpoints;
using WorkplaceTasks.Api.Models;

// Ficheiro principal da API (minimal API)
var builder = WebApplication.CreateBuilder(args);

// Configurar JSON para aceitar strings nos enums (ex: "Pending" em vez de 0)
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

// Configurar EF Core com PostgreSQL
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"));
});

// Configurar autenticação JWT
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var jwtSettings = builder.Configuration.GetSection("Jwt");
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!))
        };
    });

// Ativar autorização baseada em roles
builder.Services.AddAuthorization();

// Swagger para testar a API facilmente
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS bem aberto (frontend React em outra porta)
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

// Ajuste específico do Npgsql para timestamps
AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

// Garantir que a BD existe e fazer seed de utilizadores
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    // Seed simples de utilizadores se a tabela estiver vazia
    if (!db.Users.Any())
    {
        db.Users.AddRange(
            new AppUser { Id = "1", UserName = "admin", Password = "admin", Role = "admin" },
            new AppUser { Id = "2", UserName = "manager", Password = "manager", Role = "manager" },
            new AppUser { Id = "3", UserName = "member", Password = "member", Role = "member" }
        );
        db.SaveChanges();
    }
}

// Swagger apenas em desenvolvimento
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

// -------------------------
// Registo de Endpoints
// -------------------------
app.MapAuthEndpoints();
app.MapTaskEndpoints();
app.MapUserEndpoints();

app.Run();
