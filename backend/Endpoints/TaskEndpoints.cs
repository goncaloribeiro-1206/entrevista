using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using WorkplaceTasks.Api.Data;
using WorkplaceTasks.Api.Models;
using TaskStatus = WorkplaceTasks.Api.Models.TaskStatus;

namespace WorkplaceTasks.Api.Endpoints;

public static class TaskEndpoints
{
    public static void MapTaskEndpoints(this IEndpointRouteBuilder app)
    {
        // -------------------------
        // Endpoints de tarefas (CRUD)
        // -------------------------

        // GET /tasks - lista todas as tarefas (com filtro opcional de status)
        app.MapGet("/tasks", async (AppDbContext db, TaskStatus? status) =>
        {
            var query = db.Tasks.AsQueryable();

            if (status.HasValue)
            {
                query = query.Where(t => t.Status == status.Value);
            }

            var tasks = await query.OrderByDescending(t => t.CreatedAt).ToListAsync();
            return Results.Ok(tasks);
        }).RequireAuthorization();

        // POST /tasks - cria nova tarefa
        app.MapPost("/tasks", async (AppDbContext db, TaskItem input, ClaimsPrincipal user) =>
        {
            if (string.IsNullOrWhiteSpace(input.Title))
                return Results.BadRequest("Title é obrigatório.");

            // Id do utilizador autenticado (vem do token JWT)
            var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Results.Unauthorized();

            var now = DateTime.UtcNow;
            input.Id = 0;
            input.CreatedAt = now;
            input.UpdatedAt = now;
            input.CreatedByUserId = userId;

            db.Tasks.Add(input);
            await db.SaveChangesAsync();
            return Results.Created($"/tasks/{input.Id}", input);
        }).RequireAuthorization();

        // PUT /tasks/{id} - atualiza tarefa (respeitando regras de role)
        app.MapPut("/tasks/{id:int}", async (int id, AppDbContext db, TaskItem input, ClaimsPrincipal user) =>
        {
            var existing = await db.Tasks.FindAsync(id);
            if (existing == null) return Results.NotFound();

            var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = user.FindFirstValue(ClaimTypes.Role);
            if (userId == null || role == null) return Results.Unauthorized();

            // member só pode alterar tarefas que criou
            if (role == "member" && existing.CreatedByUserId != userId)
            {
                return Results.Forbid();
            }

            // admin e manager podem atualizar qualquer tarefa
            existing.Title = input.Title;
            existing.Description = input.Description;
            existing.Status = input.Status;
            existing.UpdatedAt = DateTime.UtcNow;

            await db.SaveChangesAsync();
            return Results.Ok(existing);
        }).RequireAuthorization();

        // DELETE /tasks/{id} - apaga tarefa (RBAC simples)
        app.MapDelete("/tasks/{id:int}", async (int id, AppDbContext db, ClaimsPrincipal user) =>
        {
            var existing = await db.Tasks.FindAsync(id);
            if (existing == null) return Results.NotFound();

            var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
            var role = user.FindFirstValue(ClaimTypes.Role);
            if (userId == null || role == null) return Results.Unauthorized();

            // Apenas admin pode apagar qualquer tarefa.
            // manager/member só podem apagar as que criaram.
            if (role != "admin" && existing.CreatedByUserId != userId)
            {
                return Results.Forbid();
            }

            db.Tasks.Remove(existing);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();
    }
}
