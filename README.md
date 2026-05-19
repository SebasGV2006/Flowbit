# Flowbit

Flowbit es una API base para una aplicacion web de productividad tipo Notion. Permite registrar usuarios, iniciar sesion, gestionar tareas por usuario, actualizar el orden para drag and drop y sincronizar cambios de tareas en tiempo real con Socket.io.

## Stack

- Monorepo con npm workspaces y Turborepo.
- API con NestJS.
- Base de datos PostgreSQL.
- ORM Prisma 7 con adapter PostgreSQL.
- Auth con JWT, Passport y bcrypt.
- Validacion con `class-validator` y `ValidationPipe` global.
- WebSocket con `@nestjs/websockets` y Socket.io.

## Dependencias instaladas

```bash
npm install -D turbo typescript prettier
npm install -w apps/api @nestjs/common @nestjs/core @nestjs/platform-express @nestjs/config @nestjs/jwt @nestjs/passport @nestjs/websockets @nestjs/platform-socket.io @prisma/client @prisma/adapter-pg pg dotenv bcrypt class-transformer class-validator passport passport-jwt reflect-metadata rxjs socket.io
npm install -w apps/api -D @nestjs/cli @nestjs/schematics prisma @types/bcrypt @types/node @types/passport-jwt @types/pg @types/jsonwebtoken eslint @eslint/js typescript-eslint globals
```

## Variables de entorno

Copia `.env.example` o `apps/api/.env.example` a `.env` o `apps/api/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
JWT_SECRET="change-me-to-a-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT="3001"
FRONTEND_ORIGIN="http://localhost:3000"
```

Los archivos `.env` y `.env.*` estan en `.gitignore`; los `.env.example` si se pueden versionar.

## Estructura principal

- `.gitignore`: ignora dependencias, builds, cache, archivos `.env` y cliente generado de Prisma.
- `package.json`: configura workspaces, scripts de Turborepo y comandos Prisma centralizados.
- `turbo.json`: define tareas `build`, `dev` y `lint`.
- `apps/api/prisma/schema.prisma`: modelos `User`, `Task` y enum `TaskStatus`.
- `apps/api/prisma.config.ts`: configura Prisma 7 y lee `DATABASE_URL`.
- `apps/api/src/prisma`: servicio global de Prisma con `PrismaPg`.
- `apps/api/src/auth`: registro, login, JWT strategy, guard y decorador de usuario actual.
- `apps/api/src/tasks`: CRUD de tareas, reordenamiento y gateway Socket.io.

## Modelo de datos

`User` tiene `id`, `email`, `password`, `createdAt` y relacion con tareas. `Task` tiene `id`, `title`, `description`, `status`, `order` y `userId`. El indice `@@index([userId, order])` ayuda a listar tareas del usuario en orden.

## Endpoints

### POST `/auth/register`

Body:

```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

Valida email y password, hashea la password con bcrypt, crea el usuario y devuelve:

```json
{
  "accessToken": "jwt",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "createdAt": "2026-05-19T00:00:00.000Z"
  }
}
```

### POST `/auth/login`

Valida credenciales y devuelve el mismo formato de respuesta que el registro.

### Rutas protegidas `/tasks`

Todas requieren:

```http
Authorization: Bearer <accessToken>
```

- `POST /tasks`: crea una tarea.
- `GET /tasks`: obtiene las tareas del usuario autenticado, ordenadas por `order`.
- `PATCH /tasks/:id`: actualiza `title`, `description`, `status` u `order`.
- `DELETE /tasks/:id`: elimina una tarea del usuario.
- `PATCH /tasks/order`: actualiza el orden de varias tareas para drag and drop.

Ejemplo para reordenar:

```json
{
  "items": [
    { "id": "task_1", "order": 0 },
    { "id": "task_2", "order": 1 }
  ]
}
```

## WebSocket

Namespace: `/tasks`

El cliente debe conectarse con token:

```ts
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001/tasks', {
  auth: {
    token: accessToken,
  },
});

socket.on('task.created', console.log);
socket.on('task.updated', console.log);
socket.on('task.deleted', console.log);
socket.on('tasks.reordered', console.log);
```

El gateway valida el JWT, busca el usuario y une el socket a la sala `user:<userId>`.

## Configurar PostgreSQL en Vercel con Prisma

1. Entra a Vercel y abre tu proyecto.
2. Ve a `Storage`.
3. Crea una base de datos PostgreSQL.
4. Copia la connection string de PostgreSQL. Para Prisma usa una URL con SSL, por ejemplo:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
```

5. Pega esa URL en `apps/api/.env`.
6. Genera un secreto JWT:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

7. Pega el valor en `JWT_SECRET`.
8. Genera Prisma Client:

```bash
npm run prisma:generate
```

9. Crea y aplica la migracion en desarrollo:

```bash
npm run prisma:migrate
```

10. En produccion, aplica migraciones con:

```bash
npm run prisma:deploy -w apps/api
```

## Como probarlo

1. Instala dependencias:

```bash
npm install
```

2. Configura `apps/api/.env` con tu `DATABASE_URL` real y un `JWT_SECRET` fuerte.

3. Genera Prisma Client:

```bash
npm run prisma:generate
```

4. Ejecuta migraciones:

```bash
npm run prisma:migrate
```

5. Levanta la API:

```bash
npm --prefix apps/api run dev
```

6. Registra un usuario:

```bash
curl.exe -X POST http://localhost:3001/auth/register -H "Content-Type: application/json" -d "{\"email\":\"grisales1214@gmail.com.com\",\"password\":\"Password123\"}"
```

7. Usa el `accessToken` devuelto para crear una tarea:

```bash
curl.exe -X POST http://localhost:3001/tasks -H "Content-Type: application/json" -H "Authorization: Bearer ACCESS_TOKEN" -d "{\"title\":\"Primera tarea\",\"description\":\"Probar Flowbit\",\"status\":\"TODO\"}"
```

8. Lista tareas:

```bash
curl.exe http://localhost:3001/tasks -H "Authorization: Bearer ACCESS_TOKEN"
```

9. Verifica build y lint:

```bash
npm run build
npm run lint
```

## Troubleshooting

Si registro, login o creacion de tareas devuelven:

```json
{
  "message": "Database access denied. Verify DATABASE_URL permissions and migrations.",
  "error": "Service Unavailable",
  "statusCode": 503
}
```

La API esta funcionando, pero PostgreSQL rechazo la operacion. Revisa que `DATABASE_URL` apunte a una base con permisos de escritura y ejecuta:

```bash
npm run prisma:migrate
```

Para produccion usa:

```bash
npm run prisma:deploy
```
