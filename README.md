# PROJETO PARA ENTREVISTA


## Passos para executar

### Backend (.NET + PostgreSQL)

1. Garantir que o PostgreSQL está a correr e criar a base de dados (ou ajustar a connection string em `backend/appsettings.json`):
   - Base de dados sugerida: `workplace_tasks`
   - Utilizador: `postgres`
   - Password: `postgres`
2. No terminal, ir para a pasta do backend:
   ```bash
   cd "backend"
   dotnet run
   ```
3. A API vai arrancar em algo como `https://localhost:5001` (ou a porta indicada pelo comando).

### Frontend (React + Vite)

1. No terminal, ir para a pasta do frontend:
   ```bash
   cd "frontend"
   npm install 
   npm run dev
   ```
2. Abrir o endereço que o Vite indicar (por exemplo `http://localhost:5173`).
3. Se necessário, ajustar a constante `API_URL` em `frontend/src/api.ts` para apontar para o URL real do backend.


## Testar RBAC (roles e contas de teste)

### Contas de teste

Foram criados 3 utilizadores seed no backend (`AppDbContext`):

- **admin**:
  - Username: `admin`
  - Password: `admin`
  - Role: `admin`
- **manager**:
  - Username: `manager`
  - Password: `manager`
  - Role: `manager`
- **member**:
  - Username: `member`
  - Password: `member`
  - Role: `member`

No frontend, basta fazer login com estes dados no formulário.

### Geração de JWT (backend)

- Endpoint de login:
  - `POST /auth/login?username={username}&password={password}`
  - Exemplo:
    - `POST /auth/login?username=admin&password=admin`
- Resposta (exemplo simplificado):
  ```json
  {
    "token": "<JWT_AQUI>",
    "user": {
      "id": "1",
      "userName": "admin",
      "role": "admin"
    }
  }
  ```
- O token deve ser enviado nos restantes endpoints de tarefas:
  - Header: `Authorization: Bearer <JWT_AQUI>`

### Endpoints principais de tarefas

- `GET /tasks` – lista todas as tarefas (com filtro opcional `?status=Pending|InProgress|Done`).
- `POST /tasks` – cria tarefa (member, manager, admin).
- `PUT /tasks/{id}` – atualiza tarefa:
  - **admin**: qualquer tarefa.
  - **manager**: qualquer tarefa.
  - **member**: só tarefas que criou.
- `DELETE /tasks/{id}` – elimina tarefa:
  - **admin**: qualquer tarefa.
  - **manager**: apenas se foi o criador.
  - **member**: apenas se foi o criador.

