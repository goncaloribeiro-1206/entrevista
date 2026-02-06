using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using WorkplaceTasks.Api.Data;
using WorkplaceTasks.Api.Models;

namespace WorkplaceTasks.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        // -------------------------
        // Endpoint de login (gera JWT)
        // -------------------------
        app.MapPost("/auth/login", async (AppDbContext db, string username, string password, IConfiguration config) =>
        {
            // Procura utilizador na BD com username/password recebidos
            var user = await db.Users.FirstOrDefaultAsync(u => u.UserName == username && u.Password == password);
            if (user == null)
            {
                return Results.Unauthorized();
            }

            // Cria token JWT com o Id e Role do utilizador
            var jwtSettings = config.GetSection("Jwt");
            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id),
                new(ClaimTypes.Name, user.UserName),
                new(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiresMinutes"]!));

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: expires,
                signingCredentials: creds
            );

            var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

            return Results.Ok(new
            {
                token = tokenString,
                user = new { id = user.Id, userName = user.UserName, role = user.Role }
            });
        });
    }
}
