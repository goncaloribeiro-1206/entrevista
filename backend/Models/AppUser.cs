namespace WorkplaceTasks.Api.Models;

// Utilizador muito simples apenas para autenticação e RBAC
public class AppUser
{
    // Identificador do utilizador (string para ser simples)
    public string Id { get; set; } = Guid.NewGuid().ToString();

    // Nome de login (ex: admin, manager, member)
    public string UserName { get; set; } = string.Empty;

    // Password em texto simples (apenas para demo, NÃO usar em produção)
    public string Password { get; set; } = string.Empty;

    // Role do utilizador: admin, manager ou member
    public string Role { get; set; } = "member";
}

