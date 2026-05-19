import { Controller, Get, Header } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  root(): string {
    return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Flowbit</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f7f8fa;
        --surface: #ffffff;
        --surface-soft: #f2f4f7;
        --border: #dde1e7;
        --text: #17181c;
        --muted: #687083;
        --primary: #4f46e5;
        --danger: #dc2626;
        --todo: #6b7280;
        --progress: #2563eb;
        --done: #8a94a6;
      }
      [data-theme='dark'] {
        color-scheme: dark;
        --bg: #111318;
        --surface: #181b21;
        --surface-soft: #20242c;
        --border: #303541;
        --text: #f4f6fb;
        --muted: #a5adbd;
        --primary: #818cf8;
        --danger: #f87171;
        --todo: #a5adbd;
        --progress: #60a5fa;
        --done: #747d8e;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      button, input, textarea, select { font: inherit; }
      button {
        min-height: 36px;
        cursor: pointer;
        border: 1px solid transparent;
        border-radius: 6px;
        background: var(--primary);
        color: #fff;
        padding: 8px 12px;
      }
      button.secondary {
        background: transparent;
        color: var(--text);
        border-color: var(--border);
      }
      button.danger {
        background: transparent;
        color: var(--danger);
        border-color: color-mix(in srgb, var(--danger), transparent 55%);
      }
      input, textarea, select {
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--surface);
        color: var(--text);
        padding: 9px 10px;
      }
      textarea { min-height: 74px; resize: vertical; }
      label {
        display: grid;
        gap: 6px;
        color: var(--muted);
        font-size: 12px;
        font-weight: 600;
      }
      .app {
        display: grid;
        grid-template-rows: auto 1fr;
        min-height: 100vh;
      }
      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 20px;
        border-bottom: 1px solid var(--border);
        background: var(--surface);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 700;
      }
      .brand-mark {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border-radius: 7px;
        background: var(--primary);
        color: #fff;
      }
      .shell {
        display: grid;
        grid-template-columns: 340px minmax(0, 1fr);
        gap: 18px;
        padding: 18px;
      }
      .panel {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
      }
      .sidebar {
        display: grid;
        gap: 14px;
        align-content: start;
        padding: 14px;
      }
      .form {
        display: grid;
        gap: 10px;
        padding: 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface-soft);
      }
      .form h2 {
        margin: 0;
        font-size: 14px;
      }
      .actions {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .actions > button { flex: 1; }
      .status-line {
        min-height: 34px;
        border: 1px solid var(--border);
        border-radius: 6px;
        background: var(--surface-soft);
        color: var(--muted);
        padding: 8px 10px;
        font-size: 12px;
        white-space: pre-wrap;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(3, minmax(230px, 1fr));
        gap: 12px;
        min-width: 0;
      }
      .column {
        min-height: calc(100vh - 130px);
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        overflow: hidden;
      }
      .column-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px;
        border-bottom: 1px solid var(--border);
        font-size: 13px;
        font-weight: 700;
      }
      .column-header span {
        display: inline-flex;
        align-items: center;
        gap: 7px;
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 999px;
        background: var(--todo);
      }
      .dot.progress { background: var(--progress); }
      .dot.done { background: var(--done); }
      .count {
        color: var(--muted);
        font-weight: 600;
      }
      .task-list {
        display: grid;
        gap: 8px;
        padding: 10px;
      }
      .task {
        display: grid;
        gap: 8px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface-soft);
        padding: 10px;
      }
      .task.done {
        background: color-mix(in srgb, var(--surface-soft), #9ca3af 16%);
        color: var(--done);
      }
      .task.done .task-title { text-decoration: line-through; }
      .task-title {
        margin: 0;
        font-size: 14px;
        line-height: 1.35;
      }
      .task-description {
        margin: 0;
        color: var(--muted);
        font-size: 12px;
        line-height: 1.45;
      }
      .task-meta {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        color: var(--muted);
        font-size: 11px;
      }
      .empty {
        border: 1px dashed var(--border);
        border-radius: 8px;
        color: var(--muted);
        padding: 18px 10px;
        text-align: center;
        font-size: 12px;
      }
      @media (max-width: 980px) {
        .shell { grid-template-columns: 1fr; }
        .board { grid-template-columns: 1fr; }
        .column { min-height: auto; }
      }
    </style>
  </head>
  <body data-theme="light">
    <div class="app">
      <header class="topbar">
        <div class="brand"><span class="brand-mark">F</span> Flowbit</div>
        <div class="actions">
          <button id="theme-button" class="secondary" type="button">Modo oscuro</button>
          <button id="logout-button" class="secondary" type="button">Salir</button>
        </div>
      </header>

      <main class="shell">
        <aside class="sidebar panel">
          <form id="register-form" class="form" method="post" action="javascript:void(0)" novalidate>
            <h2>Registro</h2>
            <label>Email<input type="email" id="register-email" autocomplete="email" required /></label>
            <label>Password<input type="password" id="register-password" autocomplete="new-password" minlength="8" required /></label>
            <button type="submit">Registrar</button>
          </form>

          <form id="login-form" class="form" method="post" action="javascript:void(0)" novalidate>
            <h2>Login</h2>
            <label>Email<input type="email" id="login-email" autocomplete="email" required /></label>
            <label>Password<input type="password" id="login-password" autocomplete="current-password" minlength="8" required /></label>
            <button type="submit">Entrar</button>
          </form>

          <form id="task-form" class="form" method="post" action="javascript:void(0)" novalidate>
            <h2>Nueva tarea</h2>
            <label>Titulo<input type="text" id="task-title" maxlength="120" required /></label>
            <label>Descripcion<textarea id="task-description" maxlength="2000"></textarea></label>
            <label>Estado
              <select id="task-status">
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </label>
            <button type="submit">Crear tarea</button>
          </form>

          <button id="refresh-tasks" class="secondary" type="button">Actualizar</button>
          <div id="status" class="status-line" role="status">Sin sesion activa.</div>
        </aside>

        <section class="board" aria-label="Tareas por estado">
          <div class="column" data-status="TODO">
            <div class="column-header"><span><i class="dot"></i>TODO</span><b id="count-TODO" class="count">0</b></div>
            <div id="column-TODO" class="task-list"></div>
          </div>
          <div class="column" data-status="IN_PROGRESS">
            <div class="column-header"><span><i class="dot progress"></i>IN_PROGRESS</span><b id="count-IN_PROGRESS" class="count">0</b></div>
            <div id="column-IN_PROGRESS" class="task-list"></div>
          </div>
          <div class="column" data-status="DONE">
            <div class="column-header"><span><i class="dot done"></i>DONE</span><b id="count-DONE" class="count">0</b></div>
            <div id="column-DONE" class="task-list"></div>
          </div>
        </section>
      </main>
    </div>

    <script>
      document.addEventListener('DOMContentLoaded', function () {
        const statuses = ['TODO', 'IN_PROGRESS', 'DONE'];
        const statusEl = document.getElementById('status');
        let accessToken = localStorage.getItem('flowbit.accessToken');

        function setStatus(message) {
          statusEl.textContent = message;
        }

        function getValue(id) {
          return document.getElementById(id).value.trim();
        }

        function authHeaders() {
          const headers = { 'Content-Type': 'application/json' };
          if (accessToken) {
            headers.Authorization = 'Bearer ' + accessToken;
          }
          return headers;
        }

        async function request(path, options = {}) {
          const response = await fetch(path, options);
          const contentType = response.headers.get('content-type') || '';
          const body = contentType.includes('application/json')
            ? await response.json()
            : { message: await response.text() };

          if (!response.ok) {
            const message = Array.isArray(body.message)
              ? body.message.join(', ')
              : body.message || JSON.stringify(body);
            throw new Error(message);
          }

          return body;
        }

        document.getElementById('register-form').addEventListener('submit', async function (event) {
          event.preventDefault();

          try {
            const result = await request('/auth/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: getValue('register-email'),
                password: getValue('register-password'),
              }),
            });
            persistSession(result);
            setStatus('Registrado y autenticado: ' + result.user.email);
            await loadTasks();
          } catch (error) {
            setStatus('Error de registro: ' + error.message);
          }
        });

        document.getElementById('login-form').addEventListener('submit', async function (event) {
          event.preventDefault();

          try {
            const result = await request('/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: getValue('login-email'),
                password: getValue('login-password'),
              }),
            });
            persistSession(result);
            setStatus('Autenticado como ' + result.user.email);
            await loadTasks();
          } catch (error) {
            setStatus('Error de login: ' + error.message);
          }
        });

        document.getElementById('task-form').addEventListener('submit', async function (event) {
          event.preventDefault();

          if (!accessToken) {
            setStatus('Debes iniciar sesion antes de crear tareas.');
            return;
          }

          try {
            await request('/tasks', {
              method: 'POST',
              headers: authHeaders(),
              body: JSON.stringify({
                title: getValue('task-title'),
                description: getValue('task-description'),
                status: document.getElementById('task-status').value,
              }),
            });
            event.target.reset();
            setStatus('Tarea creada.');
            await loadTasks();
          } catch (error) {
            setStatus('Error al crear tarea: ' + error.message);
          }
        });

        document.getElementById('refresh-tasks').addEventListener('click', loadTasks);

        document.getElementById('logout-button').addEventListener('click', function () {
          accessToken = null;
          localStorage.removeItem('flowbit.accessToken');
          localStorage.removeItem('flowbit.userEmail');
          setStatus('Sesion cerrada.');
          renderTasks([]);
        });

        document.getElementById('theme-button').addEventListener('click', function () {
          const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
          document.body.dataset.theme = nextTheme;
          this.textContent = nextTheme === 'dark' ? 'Modo claro' : 'Modo oscuro';
        });

        function persistSession(result) {
          accessToken = result.accessToken;
          localStorage.setItem('flowbit.accessToken', result.accessToken);
          localStorage.setItem('flowbit.userEmail', result.user.email);
        }

        async function loadTasks() {
          if (!accessToken) {
            renderTasks([]);
            return;
          }

          try {
            const tasks = await request('/tasks', {
              method: 'GET',
              headers: authHeaders(),
            });
            renderTasks(Array.isArray(tasks) ? tasks : []);
            setStatus('Tareas cargadas: ' + tasks.length);
          } catch (error) {
            renderTasks([]);
            setStatus('Error al cargar tareas: ' + error.message);
          }
        }

        function renderTasks(tasks) {
          statuses.forEach(function (status) {
            const column = document.getElementById('column-' + status);
            const items = tasks.filter(function (task) {
              return task.status === status;
            });
            document.getElementById('count-' + status).textContent = String(items.length);

            if (items.length === 0) {
              column.innerHTML = '<div class="empty">Sin tareas</div>';
              return;
            }

            column.innerHTML = '';
            items.forEach(function (task) {
              column.appendChild(createTaskElement(task));
            });
          });
        }

        function createTaskElement(task) {
          const article = document.createElement('article');
          article.className = 'task' + (task.status === 'DONE' ? ' done' : '');

          const title = document.createElement('h3');
          title.className = 'task-title';
          title.textContent = task.title || 'Sin titulo';

          const description = document.createElement('p');
          description.className = 'task-description';
          description.textContent = task.description || 'Sin descripcion';

          const meta = document.createElement('div');
          meta.className = 'task-meta';
          meta.textContent = task.status + ' / orden ' + (task.order ?? 0);

          const statusSelect = document.createElement('select');
          statuses.forEach(function (status) {
            const option = document.createElement('option');
            option.value = status;
            option.textContent = status;
            option.selected = task.status === status;
            statusSelect.appendChild(option);
          });
          statusSelect.addEventListener('change', function () {
            updateTaskStatus(task.id, statusSelect.value);
          });

          const deleteButton = document.createElement('button');
          deleteButton.type = 'button';
          deleteButton.className = 'danger';
          deleteButton.textContent = 'Eliminar';
          deleteButton.addEventListener('click', function () {
            deleteTask(task.id);
          });

          article.append(title, description, meta, statusSelect, deleteButton);
          return article;
        }

        async function updateTaskStatus(id, status) {
          try {
            await request('/tasks/' + id, {
              method: 'PATCH',
              headers: authHeaders(),
              body: JSON.stringify({ status }),
            });
            setStatus('Tarea actualizada.');
            await loadTasks();
          } catch (error) {
            setStatus('Error al actualizar tarea: ' + error.message);
          }
        }

        async function deleteTask(id) {
          if (!confirm('Eliminar esta tarea?')) {
            return;
          }

          try {
            await request('/tasks/' + id, {
              method: 'DELETE',
              headers: authHeaders(),
            });
            setStatus('Tarea eliminada.');
            await loadTasks();
          } catch (error) {
            setStatus('Error al eliminar tarea: ' + error.message);
          }
        }

        if (accessToken) {
          setStatus('Sesion restaurada: ' + (localStorage.getItem('flowbit.userEmail') || 'usuario'));
        }
        loadTasks();
      });
    </script>
  </body>
</html>`;
  }
}
