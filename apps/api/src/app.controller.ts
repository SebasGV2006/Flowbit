import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  root(): string {
    return `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Flowbit API - Demo</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 0; padding: 24px; background: #f4f5f7; color: #121212; }
      h1, h2 { margin: 0 0 12px; }
      section { background: #fff; border-radius: 12px; box-shadow: 0 0 20px rgba(0,0,0,.05); padding: 20px; margin-bottom: 20px; }
      input, button, textarea, select { width: 100%; padding: 10px; margin-top: 8px; margin-bottom: 14px; border: 1px solid #d1d5db; border-radius: 8px; }
      button { cursor: pointer; background: #2563eb; color: #fff; border: none; }
      button.secondary { background: #6b7280; }
      .tasks { display: grid; gap: 10px; }
      .task { padding: 16px; border: 1px solid #e5e7eb; border-radius: 10px; background: #f9fafb; }
      .task.done { opacity: .75; text-decoration: line-through; }
      .row { display: flex; gap: 10px; flex-wrap: wrap; }
      .row > * { flex: 1; min-width: 160px; }
      .status { font-size: 12px; color: #374151; }
      pre { white-space: pre-wrap; word-break: break-word; }
    </style>
  </head>
  <body>
    <h1>Flowbit API Demo</h1>
    <p>Esta página te ayuda a probar el backend en localhost. Registra un usuario, inicia sesión y crea tareas.</p>

    <section>
      <h2>Registro</h2>
      <form id="register-form">
        <input type="email" id="register-email" placeholder="Email" required />
        <input type="password" id="register-password" placeholder="Contraseña" required />
        <button type="submit">Registrar</button>
      </form>
      <div id="register-result"></div>
    </section>

    <section>
      <h2>Inicio de sesión</h2>
      <form id="login-form">
        <input type="email" id="login-email" placeholder="Email" required />
        <input type="password" id="login-password" placeholder="Contraseña" required />
        <button type="submit">Iniciar sesión</button>
      </form>
      <div id="login-result"></div>
    </section>

    <section>
      <h2>Crear tarea</h2>
      <form id="task-form">
        <input type="text" id="task-title" placeholder="Título" required />
        <textarea id="task-description" placeholder="Descripción (opcional)"></textarea>
        <select id="task-status">
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
        <button type="submit">Crear tarea</button>
      </form>
      <div id="task-result"></div>
    </section>

    <section>
      <h2>Mis tareas</h2>
      <button id="refresh-tasks" class="secondary">Actualizar lista</button>
      <div id="tasks" class="tasks"></div>
    </section>

    <section>
      <h2>Estado</h2>
      <pre id="status"></pre>
    </section>

    <script>
      const statusEl = document.getElementById('status');
      const listEl = document.getElementById('tasks');
      let accessToken = null;

      function setStatus(message) {
        statusEl.textContent = message;
      }

      function authHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        if (accessToken) {
          headers.Authorization = 'Bearer ' + accessToken;
        }
        return headers;
      }

      async function request(path, options = {}) {
        try {
          const response = await fetch(path, options);
          const body = await response.json();
          if (!response.ok) {
            throw new Error(body.message || JSON.stringify(body));
          }
          return body;
        } catch (error) {
          throw new Error(error.message || error);
        }
      }

      document.getElementById('register-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        try {
          const result = await request('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          document.getElementById('register-result').textContent = 'Registrado: ' + result.user.email;
          accessToken = result.accessToken;
          setStatus('Registrado y autenticado como ' + result.user.email);
          await loadTasks();
        } catch (error) {
          document.getElementById('register-result').textContent = 'Error: ' + error.message;
          setStatus('Error de registro');
        }
      });

      document.getElementById('login-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
          const result = await request('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          accessToken = result.accessToken;
          document.getElementById('login-result').textContent = 'Bienvenido: ' + result.user.email;
          setStatus('Autenticado como ' + result.user.email);
          await loadTasks();
        } catch (error) {
          document.getElementById('login-result').textContent = 'Error: ' + error.message;
          setStatus('Error de inicio de sesión');
        }
      });

      document.getElementById('task-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!accessToken) {
          setStatus('Debes iniciar sesión antes de crear tareas');
          return;
        }
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const status = document.getElementById('task-status').value;
        try {
          await request('/tasks', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ title, description, status }),
          });
          document.getElementById('task-result').textContent = 'Tarea creada correctamente.';
          event.target.reset();
          await loadTasks();
        } catch (error) {
          document.getElementById('task-result').textContent = 'Error: ' + error.message;
          setStatus('Error al crear tarea');
        }
      });

      document.getElementById('refresh-tasks').addEventListener('click', loadTasks);

      async function loadTasks() {
        if (!accessToken) {
          listEl.innerHTML = '<p>Inicia sesión para ver tus tareas.</p>';
          return;
        }
        try {
          const tasks = await request('/tasks', {
            method: 'GET',
            headers: authHeaders(),
          });
          if (!Array.isArray(tasks) || tasks.length === 0) {
            listEl.innerHTML = '<p>No hay tareas aún.</p>';
            return;
          }
          listEl.innerHTML = tasks
            .map(function (task) {
              return (
                '<div class="task ' +
                (task.status === 'DONE' ? 'done' : '') +
                '">' +
                '<strong>' + (task.title || '') + '</strong>' +
                '<p>' + (task.description || '') + '</p>' +
                '<span class="status">Estado: ' +
                (task.status || '') +
                ' · Orden: ' +
                (task.order ?? 0) +
                '</span>' +
                '<div class="row">' +
                '<button onclick="updateTask(\'' + task.id + '\')">Marcar/actualizar</button>' +
                '<button class="secondary" onclick="deleteTask(\'' + task.id + '\')">Eliminar</button>' +
                '</div>' +
                '</div>'
              );
            })
            .join('');
          setStatus('Tareas cargadas.');
        } catch (error) {
          listEl.innerHTML = '<p>Error al cargar tareas: ' + error.message + '</p>';
          setStatus('Error al cargar tareas');
        }
      }

      window.updateTask = async function (id) {
        try {
          const newTitle = prompt('Nuevo título');
          if (!newTitle) return;
          const newStatus = prompt('Nuevo estado (TODO, IN_PROGRESS, DONE)', 'TODO');
          await request('/tasks/' + id, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify({ title: newTitle, status: newStatus }),
          });
          setStatus('Tarea actualizada.');
          await loadTasks();
        } catch (error) {
          setStatus('Error al actualizar tarea: ' + error.message);
        }
      };

      window.deleteTask = async function (id) {
        if (!confirm('¿Eliminar esta tarea?')) return;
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
      };

      loadTasks();
    </script>
  </body>
</html>`;
  }
}
