import { useEffect, useState } from 'react';
import './App.css';
import {
  createTask,
  deleteTask,
  getTasks,
  getUsers,
  login,
  updateTask,
  updateUserRole,
} from './api';
import type { AppUser, LoggedUser, TaskItem, TaskStatus } from './api';
import { LoginForm } from './components/LoginForm';
import { TaskTable } from './components/TaskTable';
import { UserList } from './components/UserList';

// Componente principal do frontend
function App() {
  // Estado de autenticação
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoggedUser | null>(null);

  // Lista de tarefas carregadas da API
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'All'>('All');

  // Campos do formulário de criação/edição de tarefa
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('Titulo');
  const [description, setDescription] = useState('Descrição');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [editingId, setEditingId] = useState<number | null>(null);

  // Estados de erro e loading
  const [error, setError] = useState<string | null>(null);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Lista de utilizadores (só admin)
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Quando o utilizador entra (token muda), carrega tarefas e, se admin, utilizadores
  useEffect(() => {
    if (token) {
      loadTasks();
      if (user?.role === 'admin') loadUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, filterStatus]);

  // Busca a lista de tarefas da API
  async function loadTasks() {
    try {
      if (!token) return;
      setLoadingTasks(true);
      const statusToSend = filterStatus === 'All' ? undefined : filterStatus;
      const data = await getTasks(token, statusToSend);
      setTasks(data);
    } catch (e) {
      console.error(e);
      setError('Falha ao carregar tarefas');
    } finally {
      setLoadingTasks(false);
    }
  }

  // Submete o formulário de login (recebe dados do componente LoginForm)
  async function handleLogin(u: string, p: string) {
    try {
      setError(null);
      setLoadingLogin(true);
      const result = await login(u, p);
      setToken(result.token);
      setUser(result.user);
    } catch (e) {
      console.error(e);
      setError('Login inválido');
    } finally {
      setLoadingLogin(false);
    }
  }

  // Submete o formulário de tarefa (criar/editar) - Lógica mantida aqui por enquanto
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      setError(null);
      setSavingTask(true);
      if (!title.trim()) {
        setError('Título é obrigatório');
        return;
      }

      if (editingId == null) {
        await createTask(token, { title, description, status });
      } else {
        await updateTask(token, editingId, { title, description, status });
      }

      setTitle('');
      setDescription('');
      setStatus('Pending');
      setEditingId(null);
      setIsFormOpen(false); // Fecha o form após sucesso
      await loadTasks();
    } catch (e) {
      console.error(e);
      setError('Erro ao guardar tarefa');
    } finally {
      setSavingTask(false);
    }
  }

  // Preenche o formulário para editar uma tarefa
  function startEdit(task: TaskItem) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
    setIsFormOpen(true);
  }

  // Lida com remoção de uma tarefa
  async function handleDelete(id: number) {
    if (!token) return;
    if (!confirm('Eliminar esta tarefa?')) return;
    try {
      setError(null);
      setDeletingId(id);
      await deleteTask(token, id);
      await loadTasks();
    } catch (e) {
      console.error(e);
      setError('Erro ao eliminar tarefa');
    } finally {
      setDeletingId(null);
    }
  }

  // Faz logout
  function handleLogout() {
    setToken(null);
    setUser(null);
    setTasks([]);
  }

  // Carrega lista de utilizadores (só admin)
  async function loadUsers() {
    if (!token || user?.role !== 'admin') return;
    try {
      setLoadingUsers(true);
      const data = await getUsers(token);
      setUsers(data);
    } catch (e) {
      console.error(e);
      setError('Falha ao carregar utilizadores');
    } finally {
      setLoadingUsers(false);
    }
  }

  // Altera o role de um utilizador (só admin)
  async function handleChangeRole(userId: string, newRole: 'admin' | 'manager' | 'member') {
    if (!token) return;
    try {
      setError(null);
      await updateUserRole(token, userId, newRole);
      await loadUsers();
    } catch (e: unknown) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'Erro ao alterar role');
    }
  }

  if (!token || !user) {
    return <LoginForm onLogin={handleLogin} loading={loadingLogin} error={error} />;
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Workplace Tasks</h1>
        <div className="header-right">
          <span>
            Utilizador: <strong>{user.userName}</strong> ({user.role})
          </span>
          <button onClick={handleLogout} style={{ marginLeft: 8 }}>
            Sair
          </button>
        </div>
      </header>

      {error && <p className="error global-error">{error}</p>}

      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <label>
          Filtro 
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'All')}
            style={{ marginLeft: '0.5rem', padding: '0.25rem' }}
          >
            <option value="All">Todos</option>
            <option value="Pending">Pending</option>
            <option value="InProgress">InProgress</option>
            <option value="Done">Done</option>
          </select>
        </label>
      </div>

      {!isFormOpen && (
        <div style={{ marginBottom: '1.5rem' }}>
          <button onClick={() => {
            setEditingId(null);
            setTitle('');
            setDescription('');
            setStatus('Pending');
            setIsFormOpen(true);
          }}>
            + Nova Tarefa
          </button>
        </div>
      )}

      {isFormOpen && (
        <section className="card">
          <h2>{editingId ? 'Editar tarefa' : 'Nova tarefa'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Título</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="field">
              <label>Descrição</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="field">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                <option value="Pending">Pending</option>
                <option value="InProgress">InProgress</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <button type="submit" disabled={savingTask}>
              {savingTask ? 'A guardar...' : editingId ? 'Guardar alterações' : 'Criar tarefa'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle('');
                setDescription('');
                setStatus('Pending');
                setIsFormOpen(false);
              }}
              style={{ marginLeft: 8, background: '#6b7280' }}
            >
              Cancelar
            </button>
          </form>
        </section>
      )}

      <TaskTable
        tasks={tasks}
        user={user}
        loading={loadingTasks}
        onEdit={startEdit}
        onDelete={handleDelete}
        deletingId={deletingId}
      />

      <UserList
        users={users}
        currentUser={user}
        loading={loadingUsers}
        onRefresh={loadUsers}
        onRoleChange={handleChangeRole}
      />
    </div>
  );
}

export default App;
