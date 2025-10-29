# CloneKap - AI-Powered Video Editor

CloneKap es un editor de video moderno y potente que utiliza inteligencia artificial para automatizar tareas como transcripción, generación de voz y renderizado de video. Construido con Next.js, Remotion, Node.js y tecnologías de vanguardia.

## 🚀 Características

- **Editor de Video Visual**: Interfaz intuitiva con timeline drag-and-drop
- **Transcripción Automática**: Integración con OpenAI Whisper para transcripción de audio
- **Text-to-Speech**: Generación de voz con OpenAI TTS y ElevenLabs
- **Renderizado en Tiempo Real**: Preview instantáneo con Remotion
- **Renderizado en la Nube**: Procesamiento asíncrono con colas de trabajos
- **Storage en la Nube**: Almacenamiento escalable con Backblaze B2
- **Autenticación Segura**: JWT con refresh tokens
- **Progreso en Tiempo Real**: Actualizaciones live con Socket.io

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Worker        │
│   Next.js       │◄──►│   Express API   │◄──►│   BullMQ Jobs   │
│   Remotion      │    │   Socket.io     │    │   FFmpeg        │
│   React         │    │   Prisma        │    │   Chromium      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Redis         │    │   PostgreSQL    │    │   Backblaze B2  │
│   Queue/Cache   │    │   Database      │    │   Storage       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tecnologías

### Frontend
- **Next.js 14** - Framework React con SSR
- **Remotion** - Renderizado de video con React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **Socket.io Client** - Comunicación en tiempo real

### Backend
- **Node.js** - Runtime de JavaScript
- **Express** - Framework web
- **Prisma** - ORM para base de datos
- **BullMQ** - Cola de trabajos
- **Socket.io** - WebSockets
- **JWT** - Autenticación

### Worker
- **BullMQ** - Procesamiento de colas
- **OpenAI API** - Whisper y TTS
- **FFmpeg** - Procesamiento de video
- **Chromium** - Renderizado headless
- **Remotion CLI** - Renderizado de composiciones

### Infraestructura
- **PostgreSQL** - Base de datos principal
- **Redis** - Cache y cola de mensajes
- **Backblaze B2** - Almacenamiento de archivos
- **Docker** - Containerización
- **Docker Compose** - Orquestación local

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener:

1. **Node.js 20+** y npm/yarn
2. **Docker** y **Docker Compose**
3. **Cuenta de OpenAI** con acceso a Whisper y TTS
4. **Cuenta de Backblaze B2** con bucket creado
5. **Git** para clonar el repositorio

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd clonekap
```

### 2. Configurar variables de entorno

```bash
cp env.example .env
```

Las credenciales de Backblaze B2 ya están configuradas en `env.example`. Solo necesitas configurar tu clave de OpenAI:

```env
# Backblaze B2 (ya configurado)
B2_ENDPOINT=https://s3.us-east-005.backblazeb2.com
B2_ACCESS_KEY_ID=005c2b526be0baa000000001e
B2_SECRET_ACCESS_KEY=K005XGle8aqHtbey2+8O4hMmEbPPqLA
B2_BUCKET=clonekapapi
B2_REGION=us-east-005

# OpenAI (configura tu clave)
OPENAI_API_KEY=sk-...

# Base de datos
DATABASE_URL=postgres://postgres:postgres@db:5432/appdb

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000
```

### 3. Probar conexión con Backblaze B2

```bash
npm run test:b2
```

### 4. Ejecutar con Docker Compose

#### Desarrollo
```bash
docker-compose -f docker-compose.dev.yml up --build
```

#### Producción
```bash
docker-compose up --build
```

### 5. Ejecutar migraciones de base de datos

```bash
# Entrar al contenedor del backend
docker-compose exec backend bash

# Ejecutar migraciones
npx prisma migrate dev
npx prisma generate
```

## 🎯 Uso

### 1. Acceder a la aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Base de datos**: localhost:5432
- **Redis**: localhost:6379

### 2. Crear una cuenta

1. Ve a http://localhost:3000
2. Haz clic en "Sign up"
3. Crea tu cuenta

### 3. Crear un proyecto

1. Haz clic en "New Project"
2. Dale un nombre a tu proyecto
3. Comienza a editar

### 4. Añadir contenido

1. **Subir archivos**: Arrastra archivos de video/audio a la sección de assets
2. **Añadir texto**: Usa la pestaña "Text" para añadir elementos de texto
3. **Organizar timeline**: Arrastra elementos al timeline y ajusta su duración

### 5. Renderizar video

1. Ve a la panel de render (derecha)
2. Configura la resolución, FPS y calidad
3. Haz clic en "Start Render"
4. Monitorea el progreso en tiempo real
5. Descarga el video cuando esté listo

## 🔧 Desarrollo

### Estructura del proyecto

```
clonekap/
├── frontend/          # Next.js + Remotion
│   ├── src/
│   │   ├── pages/     # Páginas de Next.js
│   │   ├── components/ # Componentes React
│   │   ├── remotion/  # Composiciones de Remotion
│   │   └── types/     # Tipos TypeScript
│   └── package.json
├── backend/           # Express API
│   ├── src/
│   │   ├── controllers/ # Controladores
│   │   ├── routes/     # Rutas
│   │   ├── services/   # Servicios
│   │   ├── jobs/       # Cola de trabajos
│   │   └── middleware/ # Middleware
│   └── prisma/        # Esquema de base de datos
├── worker/            # Worker de procesamiento
│   ├── src/
│   │   ├── renderJob.ts    # Renderizado de video
│   │   ├── transcribeJob.ts # Transcripción
│   │   └── ttsJob.ts       # Text-to-Speech
│   └── package.json
└── docker-compose.yml
```

### Comandos de desarrollo

```bash
# Frontend
cd frontend
npm run dev

# Backend
cd backend
npm run dev

# Worker
cd worker
npm run dev

# Base de datos
npx prisma studio
```

### API Endpoints

#### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Renovar token
- `GET /api/auth/profile` - Obtener perfil

#### Proyectos
- `GET /api/projects` - Listar proyectos
- `POST /api/projects` - Crear proyecto
- `GET /api/projects/:id` - Obtener proyecto
- `PUT /api/projects/:id` - Actualizar proyecto
- `DELETE /api/projects/:id` - Eliminar proyecto

#### Renderizado
- `POST /api/projects/:id/render` - Iniciar render
- `GET /api/renders/:id/status` - Estado del render
- `GET /api/renders/:id/download` - Descargar video

#### Upload
- `POST /api/upload-url` - URL de subida
- `POST /api/upload/confirm` - Confirmar subida

## 🧪 Testing

```bash
# Ejecutar tests del backend
cd backend
npm test

# Ejecutar tests del worker
cd worker
npm test
```

## 🚀 Despliegue

### Despliegue en Railway (Recomendado)

Railway es la opción más fácil para desplegar CloneKap:

1. **Instalar Railway CLI**:
   ```bash
   npm install -g @railway/cli
   ```

2. **Configurar proyecto**:
   ```bash
   ./scripts/setup-railway.sh
   ```

3. **Configurar variables de entorno** en Railway dashboard:
   - `OPENAI_API_KEY`: Tu clave de OpenAI
   - `ELEVENLABS_API_KEY`: (Opcional) Tu clave de ElevenLabs

4. **¡Listo!** Tu app estará disponible en `https://tu-app.railway.app`

📖 **Documentación completa**: [docs/RAILWAY_DEPLOYMENT.md](docs/RAILWAY_DEPLOYMENT.md)

### Despliegue con Docker

1. **Configurar variables de entorno de producción**
2. **Construir imágenes**:
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```
3. **Ejecutar en producción**:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Despliegue en la nube

#### Opción 1: VPS con Docker
1. Configurar servidor con Docker
2. Clonar repositorio
3. Configurar variables de entorno
4. Ejecutar `docker-compose up -d`

#### Opción 2: Kubernetes
1. Crear manifiestos de Kubernetes
2. Configurar secrets para variables de entorno
3. Desplegar con `kubectl apply`

## 📊 Monitoreo

### Logs
```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f worker
```

### Métricas
- **Redis**: Monitorear cola de trabajos
- **PostgreSQL**: Monitorear rendimiento de base de datos
- **Backblaze B2**: Monitorear uso de almacenamiento

## 🔒 Seguridad

### Variables de entorno
- Nunca commitees archivos `.env`
- Usa secretos seguros en producción
- Rota las claves regularmente

### Autenticación
- JWT con expiración corta (15 minutos)
- Refresh tokens con expiración larga (7 días)
- Validación de tokens en cada request

### Upload de archivos
- Validación de tipos MIME
- Límites de tamaño de archivo
- Escaneo de malware (recomendado)

## 🐛 Troubleshooting

### Problemas comunes

#### 1. Error de Chromium en worker
```bash
# Verificar que Chromium esté instalado
docker-compose exec worker which chromium

# Verificar permisos
docker-compose exec worker ls -la /usr/bin/chromium
```

#### 2. Error de conexión a base de datos
```bash
# Verificar que PostgreSQL esté corriendo
docker-compose ps db

# Verificar logs
docker-compose logs db
```

#### 3. Error de Redis
```bash
# Verificar que Redis esté corriendo
docker-compose ps redis

# Verificar conexión
docker-compose exec redis redis-cli ping
```

#### 4. Error de Backblaze B2
- Verificar credenciales en `.env`
- Verificar que el bucket existe
- Verificar permisos de la clave API

### Logs de debug

```bash
# Habilitar logs detallados
export DEBUG=*
docker-compose up
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- [Remotion](https://www.remotion.dev/) - Framework de renderizado de video
- [OpenAI](https://openai.com/) - APIs de IA
- [Backblaze B2](https://www.backblaze.com/b2/) - Almacenamiento en la nube
- [BullMQ](https://docs.bullmq.io/) - Cola de trabajos
- [Prisma](https://www.prisma.io/) - ORM de base de datos

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa la sección de [Troubleshooting](#-troubleshooting)
2. Busca en los [Issues](https://github.com/your-repo/issues)
3. Crea un nuevo issue con detalles del problema

---

**¡Disfruta creando videos increíbles con CloneKap! 🎬✨**
