namespace WorkplaceTasks.Api.Models;

// Enum muito simples para o estado de uma tarefa
public enum TaskStatus
{
    // Tarefa criada mas ainda não iniciada
    Pending,
    // Tarefa em execução
    InProgress,
    // Tarefa concluída
    Done
}

