import type { LoggedUser, TaskItem } from '../api';

interface TaskTableProps {
    tasks: TaskItem[];
    user: LoggedUser;
    loading: boolean;
    onEdit: (task: TaskItem) => void;
    onDelete: (id: number) => void;
    deletingId: number | null;
}

export function TaskTable({ tasks, user, loading, onEdit, onDelete, deletingId }: TaskTableProps) {
    // Traduz o Id do criador para um nome amigável (admin, manager, member)
    function getCreatorName(userId: string): string {
        const userMap: Record<string, string> = {
            '1': 'admin',
            '2': 'manager',
            '3': 'member',
        };
        return userMap[userId] || userId;
    }

    // Regras de UI: quem pode ver o botão Editar
    function canEdit(task: TaskItem): boolean {
        if (!user) return false;
        if (user.role === 'admin') return true;
        if (user.role === 'manager') return true;
        return task.createdByUserId === user.id;
    }

    // Regras de UI: quem pode ver o botão Eliminar
    function canDelete(task: TaskItem): boolean {
        if (!user) return false;
        if (user.role === 'admin') return true;
        return task.createdByUserId === user.id;
    }

    return (
        <section className="card">
            <h2>Lista de tarefas</h2>
            {loading && <p className="loading">A carregar tarefas...</p>}
            {!loading && tasks.length === 0 && <p>Sem tarefas.</p>}
            {!loading && tasks.length > 0 && (
                <table className="table">
                    <thead>
                        <tr>
                            <th>Título</th>
                            <th>Descrição</th>
                            <th>Status</th>
                            <th>Criador</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((t) => (
                            <tr key={t.id}>
                                <td>{t.title}</td>
                                <td>{t.description}</td>
                                <td>
                                    <span className={`status status-${t.status}`}>{t.status}</span>
                                </td>
                                <td>{getCreatorName(t.createdByUserId)}</td>
                                <td>
                                    {canEdit(t) && (
                                        <button onClick={() => onEdit(t)} style={{ marginRight: 4 }}>
                                            Editar
                                        </button>
                                    )}
                                    {canDelete(t) && (
                                        <button onClick={() => onDelete(t.id)} disabled={deletingId === t.id}>
                                            {deletingId === t.id ? 'A eliminar...' : 'Eliminar'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}
