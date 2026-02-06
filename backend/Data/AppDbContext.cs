using Microsoft.EntityFrameworkCore;
using WorkplaceTasks.Api.Models;

namespace WorkplaceTasks.Api.Data;

// DbContext do Entity Framework que representa a base de dados
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // Tabela de tarefas
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    // Tabela de utilizadores (para autenticação e roles)
    public DbSet<AppUser> Users => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed muito simples de utilizadores de teste
        modelBuilder.Entity<AppUser>().HasData(
            new AppUser { Id = "1", UserName = "admin", Password = "admin", Role = "admin" },
            new AppUser { Id = "2", UserName = "manager", Password = "manager", Role = "manager" },
            new AppUser { Id = "3", UserName = "member", Password = "member", Role = "member" }
        );
    }
}

