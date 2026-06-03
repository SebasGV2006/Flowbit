# Flowbit

> Una plataforma moderna de productividad basada en Notion con soporte para gestión de tareas en tiempo real, internacionalización y una experiencia de usuario fluida.

[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6+-blue)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-336791)](https://www.postgresql.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1-red)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-19.0-61dafb)](https://react.dev/)

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Uso de Internacionalización](#uso-de-internacionalización)
- [WebSocket en Tiempo Real](#websocket-en-tiempo-real)
- [Despliegue](#despliegue)
- [Troubleshooting](#troubleshooting)

---

## ✨ Características

### Gestión de Tareas
- ✅ Crear, actualizar, eliminar y reordenar tareas
- ✅ Drag and drop fluido con animaciones suaves
- ✅ Tablero Kanban con tres estados (TODO, IN_PROGRESS, DONE)
- ✅ Tareas completadas mostradas con opacidad visual

### Sistema de Prioridades
- 🔴 **Alta** (HIGH) - Naranja `#7c2d12`
- 🟡 **Media** (MEDIUM) - Amarillo `#92400e`
- 🟢 **Baja** (LOW) - Verde `#065f46`

### Autenticación y Seguridad
- 🔐 JWT con acceso y refresh tokens
- 🔒 Contraseñas hasheadas con bcrypt
- 👤 Sistema de registro y login validado

### Internacionalización
- 🌍 Soporte completo para español e inglés
- 🔄 Cambio de idioma con recarga automática
- 💾 Persistencia de preferencias de idioma

### Experiencia de Usuario
- 🎨 Tema oscuro/claro personalizable
- ✨ Animaciones con Framer Motion
- 📱 Responsive design para todos los dispositivos
- 🔌 Sincronización en tiempo real con WebSocket

---

## 🛠 Stack Tecnológico

### Backend
| Tecnología | Versión | Propósito |
|-----------|---------|----------|
| NestJS | 11.1.21 | Framework Node.js |
| Prisma | 7.8.0 | ORM y migraciones |
| PostgreSQL | 12+ | Base de datos |
| JWT | 11.0.2 | Autenticación |
| Socket.io | 4.8.3 | Tiempo real |

### Frontend
| Tecnología | Versión | Propósito |
|-----------|---------|----------|
| React | 19.0 | Librería UI |
| Vite | 5.4.1 | Build tool |
| TypeScript | 5.6.2 | Tipado |
| TailwindCSS | 3.4.4 | Estilos |
| Framer Motion | 11.0 | Animaciones |
| @dnd-kit | ^4.0 | Drag and drop |

### DevOps
| Herramienta | Propósito |
|-----------|----------|
| Turborepo | Monorepo orchestration |
| npm workspaces | Gestión de paquetes |
| Prisma | Migraciones de BD |

---

## 📦 Requisitos Previos

- **Node.js** 20.0 o superior
- **npm** 10.0 o superior
- **PostgreSQL** 12 o superior
- Una conexión a internet para descargar dependencias

---

## 🚀 Instalación

### 1. Clonar y dependencias

```bash
git clone <repository-url>
cd flowbit
npm install
```

### 2. Generar cliente Prisma

```bash
npm run prisma:generate
```

### 3. Configurar variables de entorno

Ver sección [Configuración](#configuración).

### 4. Ejecutar migraciones

```bash
npm run prisma:migrate
```

### 5. Iniciar desarrollo

```bash
npm run dev
```

- API: http://localhost:3001
- Frontend: http://localhost:5173

---

## ⚙️ Configuración

### Variables de Entorno

Crea `apps/api/.env` basado en `apps/api/.env.example`:

```env
# Base de Datos
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"

# JWT
JWT_SECRET="tu-secreto-muy-largo-y-seguro-aqui"
JWT_EXPIRES_IN="7d"

# Servidor
PORT=3001
NODE_ENV="development"

# CORS
FRONTEND_ORIGIN="http://localhost:3000"
```

### Generar JWT_SECRET seguro

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 📁 Estructura del Proyecto

```
flowbit/
├── apps/
│   ├── api/                          # Backend NestJS
│   │   ├── src/
│   │   │   ├── auth/                 # Autenticación JWT
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── decorators/
│   │   │   │   ├── guards/
│   │   │   │   └── strategies/
│   │   │   ├── tasks/                # CRUD de tareas
│   │   │   │   ├── tasks.controller.ts
│   │   │   │   ├── tasks.service.ts
│   │   │   │   ├── tasks.gateway.ts  # WebSocket
│   │   │   │   └── dto/
│   │   │   ├── prisma/               # Configuración ORM
│   │   │   ├── config/               # Variables de entorno
│   │   │   └── main.ts               # Punto de entrada
│   │   └── prisma/
│   │       ├── schema.prisma         # Modelos de BD
│   │       └── migrations/
│   │
│   └── web/                          # Frontend React
│       ├── src/
│       │   ├── components/           # Componentes React
│       │   │   ├── TaskCard.tsx
│       │   │   ├── TaskModal.tsx
│       │   │   ├── KanbanColumn.tsx
│       │   │   └── ...
│       │   ├── pages/                # Páginas principales
│       │   │   ├── AuthPage.tsx
│       │   │   └── DashboardPage.tsx
│       │   ├── hooks/                # Hooks personalizados
│       │   │   ├── useI18n.ts
│       │   │   ├── useAuthStore.ts
│       │   │   └── useTheme.ts
│       │   ├── api/                  # Llamadas HTTP
│       │   ├── locales/              # Traducciones i18n
│       │   │   ├── es.json
│       │   │   └── en.json
│       │   ├── styles/               # CSS global
│       │   └── main.tsx              # Punto de entrada
│       └── vite.config.ts
│
├── package.json                      # Workspace root
├── turbo.json                        # Configuración Turborepo
└── README.md

```

### Modelo de Datos

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // Hasheada con bcrypt
  tasks     Task[]
  createdAt DateTime @default(now())
}

model Task {
  id          String     @id @default(cuid())
  title       String     // 1-120 caracteres
  description String?    // 0-2000 caracteres
  status      TaskStatus @default(TODO)
  priority    TaskPriority @default(MEDIUM)
  order       Int        @default(0)
  userId      String
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, order])
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
}
```

---

## 🔌 API Endpoints

### Autenticación

#### POST `/auth/register`
Registrar nuevo usuario.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "clx1234567890abcdef",
    "email": "user@example.com",
    "createdAt": "2026-06-03T10:30:00Z"
  }
}
```

#### POST `/auth/login`
Iniciar sesión.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response:** Mismo formato que registro.

### Tareas (Protegidas con JWT)

Todas las siguientes rutas requieren:
```http
Authorization: Bearer {accessToken}
```

#### GET `/tasks`
Obtener todas las tareas del usuario autenticado (ordenadas por `order`).

**Response:**
```json
[
  {
    "id": "task123",
    "title": "Implementar drag and drop",
    "description": "Mejorar UX del tablero",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "order": 0
  },
  ...
]
```

#### POST `/tasks`
Crear una nueva tarea.

**Request:**
```json
{
  "title": "Nueva tarea",
  "description": "Descripción opcional",
  "status": "TODO",
  "priority": "MEDIUM"
}
```

#### PATCH `/tasks/:id`
Actualizar una tarea existente.

**Request:**
```json
{
  "status": "IN_PROGRESS",
  "priority": "HIGH"
}
```

#### PATCH `/tasks/order`
Reordenar múltiples tareas (para drag and drop).

**Request:**
```json
{
  "items": [
    { "id": "task1", "order": 0 },
    { "id": "task2", "order": 1 },
    { "id": "task3", "order": 2 }
  ]
}
```

#### DELETE `/tasks/:id`
Eliminar una tarea.

**Response:**
```json
{
  "id": "task123"
}
```

---

## 🌍 Uso de Internacionalización

### Hook useI18n

```typescript
import { useI18n } from './hooks/useI18n';

export function MyComponent() {
  const { t, changeLanguage, currentLanguage } = useI18n();

  return (
    <div>
      <h1>{t('app_title')}</h1>
      <p>Idioma actual: {currentLanguage}</p>
      
      <button onClick={() => changeLanguage('es')}>
        {t('spanish')}
      </button>
      <button onClick={() => changeLanguage('en')}>
        {t('english')}
      </button>
    </div>
  );
}
```

### Agregar Nuevas Traducciones

1. **Editar `apps/web/src/locales/es.json`:**
```json
{
  "mi_clave": "Valor en español"
}
```

2. **Editar `apps/web/src/locales/en.json`:**
```json
{
  "mi_clave": "Value in English"
}
```

3. **Usar en componentes:**
```tsx
<p>{t('mi_clave')}</p>
```

### Idiomas Soportados

| Código | Idioma |
|--------|--------|
| `es` | Español |
| `en` | English |

---

## ⚡ WebSocket en Tiempo Real

### Conexión

```typescript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001/tasks', {
  auth: {
    token: accessToken,
  },
});
```

### Eventos Disponibles

| Evento | Descripción | Payload |
|--------|------------|---------|
| `task.created` | Nueva tarea creada | `Task` |
| `task.updated` | Tarea actualizada | `Task` |
| `task.deleted` | Tarea eliminada | `{ id: string }` |
| `tasks.reordered` | Tareas reordenadas | `Task[]` |

### Ejemplo de Uso

```typescript
socket.on('task.created', (task) => {
  console.log('Nueva tarea:', task);
});

socket.on('task.updated', (task) => {
  console.log('Tarea actualizada:', task);
});
```

---

## 🚀 Despliegue

### Deploying en Vercel (Recomendado)

#### 1. Crear Base de Datos PostgreSQL en Vercel

1. Ve a [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecciona tu proyecto
3. Ve a **Storage** → **Create Database** → **PostgreSQL**
4. Copia la connection string

#### 2. Configurar Variables de Entorno

En Vercel Project Settings → **Environment Variables**, agrega:

```
DATABASE_URL=postgresql://...
JWT_SECRET=tu-secreto-aqui
FRONTEND_ORIGIN=https://tu-dominio.vercel.app
```

#### 3. Desplegar Migraciones

```bash
npm run prisma:deploy -w apps/api
```

#### 4. Deploy

```bash
vercel deploy
```

### Deploy en Docker (Opcional)

Crea `Dockerfile` en raíz:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
```

---

## 🐛 Troubleshooting

### Error: "Database access denied"

**Síntoma:**
```json
{
  "message": "Database access denied. Verify DATABASE_URL permissions and migrations.",
  "error": "Service Unavailable",
  "statusCode": 503
}
```

**Solución:**
1. Verifica que `DATABASE_URL` sea correcto
2. Ejecuta migraciones:
```bash
npm run prisma:migrate
```

### Error: "Invalid token"

**Causa:** Token JWT expirado o inválido

**Solución:** Vuelve a iniciar sesión para obtener un token nuevo

### El idioma no cambia

**Causa:** Caché del navegador

**Solución:** Limpia el caché o abre en modo incógnito

### Problemas con PostgreSQL en desarrollo

```bash
# Verifica conexión
psql $DATABASE_URL

# Reinicia migraciones
npm run prisma:migrate -- --skip-seed

# Reset completo (⚠️ Borra datos)
npm run prisma:migrate reset
```

---

## 📚 Scripts Disponibles

```bash
# Desarrollo
npm run dev                           # Inicia todos los servicios
npm run build                         # Build de producción
npm run lint                          # Ejecuta linter

# Prisma
npm run prisma:generate              # Genera Prisma Client
npm run prisma:migrate               # Crea migraciones
npm run prisma:deploy                # Aplica migraciones en prod
npm run prisma:studio                # Abre Prisma Studio (UI)

# API
npm run dev -w apps/api              # Inicia solo la API
npm run build -w apps/api            # Build solo API

# Frontend
npm run dev -w apps/web              # Inicia solo frontend
npm run build -w apps/web            # Build solo frontend
```

---

## 📄 Licencia

Este proyecto está bajo licencia MIT. Ver `LICENSE` para más detalles.

---

## 👨‍💻 Autor

Desarrollado con ❤️ por el equipo de Flowbit.

---

**Última actualización:** Junio 3, 2026
