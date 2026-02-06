// Tipos partilhados com o backend
export type TaskStatus = 'Pending' | 'InProgress' | 'Done';
// Modelo de uma tarefa visto do lado do frontend
export interface TaskItem {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string;
}

// Informação básica do utilizador autenticado
export interface LoggedUser {
  id: string;
  userName: string;
  role: 'admin' | 'manager' | 'member';
}

// Utilizador na lista de gestão (sem password)
export interface AppUser {
  id: string;
  userName: string;
  role: 'admin' | 'manager' | 'member';
}

// URL do backend (ajusta se mudares a porta)
const API_URL = 'http://localhost:5094';

// Chamada à API de login (recebe token JWT e dados do utilizador)
export async function login(username: string, password: string) {
  const params = new URLSearchParams({ username, password });
  const res = await fetch(`${API_URL}/auth/login?${params.toString()}`, {
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error('Login inválido');
  }
  return (await res.json()) as { token: string; user: LoggedUser };
}

// GET /tasks - devolve lista de tarefas
export async function getTasks(token: string, status?: TaskStatus): Promise<TaskItem[]> {
  const url = new URL(`${API_URL}/tasks`);
  if (status) {
    url.searchParams.append('status', status);
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error('Erro ao carregar tarefas');
  return res.json();
}

// POST /tasks - cria nova tarefa
export async function createTask(token: string, data: Partial<TaskItem>): Promise<TaskItem> {
  const res = await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erro ao criar tarefa');
  return res.json();
}

// PUT /tasks/{id} - atualiza tarefa existente
export async function updateTask(token: string, id: number, data: Partial<TaskItem>): Promise<TaskItem> {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erro ao atualizar tarefa');
  return res.json();
}

// DELETE /tasks/{id} - apaga tarefa
export async function deleteTask(token: string, id: number): Promise<void> {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error('Erro ao apagar tarefa');
}

// GET /users - lista utilizadores (só admin)
export async function getUsers(token: string): Promise<AppUser[]> {
  const res = await fetch(`${API_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Erro ao carregar utilizadores');
  return res.json();
}

// PUT /users/{id}/role - altera role (só admin)
export async function updateUserRole(
  token: string,
  id: string,
  newRole: 'admin' | 'manager' | 'member'
): Promise<AppUser> {
  const res = await fetch(`${API_URL}/users/${id}/role?newRole=${newRole}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || 'Erro ao alterar role');
  }
  return res.json();
}
