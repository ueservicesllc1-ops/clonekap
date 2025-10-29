# 🚀 Despliegue de CloneKap en Railway

Railway es una plataforma perfecta para desplegar CloneKap porque maneja automáticamente la base de datos PostgreSQL y Redis, y es compatible con Docker.

## 📋 Prerrequisitos

1. **Cuenta de Railway**: [railway.app](https://railway.app)
2. **Cuenta de Backblaze B2**: Ya configurada
3. **Cuenta de OpenAI**: Para Whisper y TTS
4. **GitHub**: Para conectar el repositorio

## 🚀 Pasos para Desplegar

### 1. Preparar el Repositorio

```bash
# Asegúrate de que todos los archivos estén committeados
git add .
git commit -m "Prepare for Railway deployment"
git push origin main
```

### 2. Crear Proyecto en Railway

1. Ve a [railway.app](https://railway.app)
2. Haz clic en "New Project"
3. Selecciona "Deploy from GitHub repo"
4. Conecta tu repositorio de GitHub
5. Selecciona el repositorio `clonekap`

### 3. Configurar Base de Datos

Railway creará automáticamente PostgreSQL y Redis:

1. En tu proyecto de Railway, haz clic en "New"
2. Selecciona "Database" → "PostgreSQL"
3. Repite para "Database" → "Redis"

### 4. Configurar Variables de Entorno

En Railway, ve a tu servicio y configura estas variables:

```env
# Backblaze B2 (ya configurado)
B2_ENDPOINT=https://s3.us-east-005.backblazeb2.com
B2_ACCESS_KEY_ID=005c2b526be0baa000000001e
B2_SECRET_ACCESS_KEY=K005XGle8aqHtbey2+8O4hMmEbPPqLA
B2_BUCKET=clonekap
B2_REGION=us-east-005

# OpenAI (configura tu clave)
OPENAI_API_KEY=sk-your-openai-key-here

# JWT (genera claves seguras)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# URLs (Railway las generará automáticamente)
FRONTEND_URL=https://your-app-name.railway.app
BACKEND_URL=https://your-app-name.railway.app

# Railway automáticamente configurará:
# DATABASE_URL=postgresql://postgres:password@containers-us-west-xxx.railway.app:5432/railway
# REDIS_URL=redis://default:password@containers-us-west-xxx.railway.app:6379
```

### 5. Configurar el Build

Railway detectará automáticamente el `Dockerfile.railway` y usará la configuración de `railway.json`.

### 6. Ejecutar Migraciones

Una vez desplegado, ejecuta las migraciones de Prisma:

```bash
# Conecta a tu servicio en Railway
railway connect

# Ejecuta migraciones
railway run npx prisma migrate deploy
```

## 🔧 Configuración Avanzada

### 1. Dominio Personalizado

1. En Railway, ve a tu servicio
2. Haz clic en "Settings" → "Domains"
3. Añade tu dominio personalizado
4. Configura los registros DNS según las instrucciones

### 2. Variables de Entorno por Entorno

Railway permite configurar variables diferentes para:
- **Production**: Variables de producción
- **Preview**: Variables de desarrollo
- **Development**: Variables locales

### 3. Monitoreo

Railway incluye:
- **Logs en tiempo real**
- **Métricas de rendimiento**
- **Alertas automáticas**
- **Health checks**

## 🧪 Pruebas Post-Despliegue

### 1. Verificar Health Check

```bash
curl https://your-app-name.railway.app/api/health
```

### 2. Probar Conexión B2

```bash
curl https://your-app-name.railway.app/api/test-b2
```

### 3. Probar Autenticación

```bash
# Registrar usuario
curl -X POST https://your-app-name.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Iniciar sesión
curl -X POST https://your-app-name.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🚨 Solución de Problemas

### Error: "Database connection failed"

- Verifica que PostgreSQL esté configurado en Railway
- Revisa la variable `DATABASE_URL`
- Ejecuta las migraciones: `railway run npx prisma migrate deploy`

### Error: "Redis connection failed"

- Verifica que Redis esté configurado en Railway
- Revisa la variable `REDIS_URL`

### Error: "B2 access denied"

- Verifica las credenciales de Backblaze B2
- Asegúrate de que el bucket existe y es accesible

### Error: "OpenAI API error"

- Verifica tu clave de OpenAI
- Asegúrate de que tienes créditos disponibles

## 📊 Monitoreo y Logs

### 1. Ver Logs

```bash
# Logs en tiempo real
railway logs

# Logs específicos del servicio
railway logs --service your-service-name
```

### 2. Métricas

En Railway dashboard:
- **CPU Usage**
- **Memory Usage**
- **Network I/O**
- **Database Connections**

### 3. Alertas

Configura alertas para:
- **High CPU usage**
- **Memory leaks**
- **Database connection errors**
- **API errors**

## 🔄 Actualizaciones

### 1. Deploy Automático

Railway despliega automáticamente cuando haces push a la rama principal.

### 2. Deploy Manual

```bash
# Deploy específico
railway up

# Deploy con variables específicas
railway up --env-file .env.production
```

### 3. Rollback

```bash
# Ver deployments
railway deployments

# Rollback a versión anterior
railway rollback <deployment-id>
```

## 💰 Costos

Railway tiene un plan gratuito generoso:
- **$5 de crédito mensual**
- **PostgreSQL incluido**
- **Redis incluido**
- **Deployments ilimitados**

Para producción, considera:
- **Pro plan**: $20/mes
- **Team plan**: $99/mes
- **Enterprise**: Contactar ventas

## 🎯 Próximos Pasos

1. **Desplegar en Railway**
2. **Configurar dominio personalizado**
3. **Configurar CI/CD**
4. **Implementar monitoreo avanzado**
5. **Configurar backups automáticos**

## 📞 Soporte

- **Railway Docs**: [docs.railway.app](https://docs.railway.app)
- **Railway Discord**: [discord.gg/railway](https://discord.gg/railway)
- **CloneKap Issues**: [GitHub Issues](https://github.com/your-repo/issues)

¡Tu aplicación CloneKap estará lista para producción en Railway! 🚀
