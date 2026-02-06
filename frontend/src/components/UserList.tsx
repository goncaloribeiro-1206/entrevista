import type { AppUser, LoggedUser } from '../api';

interface UserListProps {
    users: AppUser[];
    currentUser: LoggedUser;
    loading: boolean;
    onRefresh: () => void;
    onRoleChange: (userId: string, newRole: 'admin' | 'manager' | 'member') => void;
}

export function UserList({ users, currentUser, loading, onRefresh, onRoleChange }: UserListProps) {
    if (currentUser.role !== 'admin') return null;

    return (
        <section className="card">
            <h2>Utilizadores</h2>
            <button onClick={onRefresh} disabled={loading} style={{ marginBottom: '1rem' }}>
                {loading ? 'A carregar...' : 'Atualizar lista'}
            </button>
            {loading && <p className="loading">A carregar utilizadores...</p>}
            {!loading && users.length > 0 && (
                <table className="table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Alterar role</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id}>
                                <td>{u.userName}</td>
                                <td>
                                    <span className={`status status-${u.role}`}>{u.role}</span>
                                </td>
                                <td>
                                    <select
                                        value={u.role}
                                        onChange={(e) => onRoleChange(u.id, e.target.value as 'admin' | 'manager' | 'member')}
                                        disabled={u.id === currentUser.id}
                                    >
                                        <option value="member">member</option>
                                        <option value="manager">manager</option>
                                        <option value="admin">admin</option>
                                    </select>
                                    {u.id === currentUser.id && (
                                        <span style={{ marginLeft: 8, fontSize: '0.85rem', color: '#666' }}>
                                            (és tu)
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
            {!loading && users.length === 0 && <p>Clica em &quot;Atualizar lista&quot; para ver utilizadores.</p>}
        </section>
    );
}
