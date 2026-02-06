using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using WorkplaceTasks.Api.Data;

namespace WorkplaceTasks.Api.Endpoints;

public static class UserEndpoints
{
    public static void MapUserEndpoints(this IEndpointRouteBuilder app)
    {
        // -------------------------
        // Gestão de utilizadores (só admin): listar e alterar role
        // -------------------------

        // GET /users - lista todos os utilizadores (só admin)
        app.MapGet("/users", async (AppDbContext db, ClaimsPrincipal user) =>
        {
            var role = user.FindFirstValue(ClaimTypes.Role);
            if (role != "admin")
                return Results.Forbid();

            var users = await db.Users
                .Select(u => new { u.Id, u.UserName, u.Role })
                .ToListAsync();
            return Results.Ok(users);
        }).RequireAuthorization();

        // PUT /users/{id}/role - altera o role de um utilizador (só admin)
        app.MapPut("/users/{id}/role", async (string id, AppDbContext db, string newRole, ClaimsPrincipal user) =>
        {
            var role = user.FindFirstValue(ClaimTypes.Role);
            if (role != "admin")
                return Results.Forbid();

            var existing = await db.Users.FindAsync(id);
            if (existing == null)
                return Results.NotFound();

            // Não permitir alterar o próprio role
            var currentUserId = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (existing.Id == currentUserId)
                return Results.BadRequest("Não podes alterar o teu próprio role.");

            if (newRole != "admin" && newRole != "manager" && newRole != "member")
                return Results.BadRequest("Role deve ser admin, manager ou member.");

            existing.Role = newRole;
            await db.SaveChangesAsync();

            return Results.Ok(new { existing.Id, existing.UserName, existing.Role });
        }).RequireAuthorization();
    }
}
