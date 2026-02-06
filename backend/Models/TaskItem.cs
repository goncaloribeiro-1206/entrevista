using System.ComponentModel.DataAnnotations;

namespace WorkplaceTasks.Api.Models;

// Entidade principal da aplicação: uma tarefa
public class TaskItem
{
    // Chave primária da tarefa (auto-incremento)
    public int Id { get; set; }

    // Título curto da tarefa
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    // Descrição opcional com mais detalhe
    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    // Estado atual da tarefa (Pending, InProgress, Done)
    [Required]
    public TaskStatus Status { get; set; } = TaskStatus.Pending;

    // Data de criação (preenchida no backend)
    public DateTime CreatedAt { get; set; }

    // Data da última atualização (preenchida no backend)
    public DateTime UpdatedAt { get; set; }

    // Id do utilizador que criou a tarefa (usado para RBAC)
    [Required]
    public string CreatedByUserId { get; set; } = string.Empty;
}

