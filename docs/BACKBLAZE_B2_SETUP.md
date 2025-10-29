# Configuración de Backblaze B2 para CloneKap

## 📋 Información de tu Bucket

- **Bucket Name**: `clonekapapi`
- **Bucket ID**: `4ce2fb8502e63b2e90ab0a1a`
- **Endpoint**: `s3.us-east-005.backblazeb2.com`
- **Region**: `us-east-005`
- **Type**: Public
- **File Lifecycle**: Keep all versions

## 🔑 Credenciales

- **Key ID**: `005c2b526be0baa000000001e`
- **Key Name**: `clonekapapi`
- **Application Key**: `K005XGle8aqHtbey2+8O4hMmEbPPqLA`

## ⚙️ Configuración

### 1. Variables de Entorno

Las credenciales ya están configuradas en `env.example`:

```env
# Backblaze B2 (S3 compatible)
B2_ENDPOINT=https://s3.us-east-005.backblazeb2.com
B2_ACCESS_KEY_ID=005c2b526be0baa000000001e
B2_SECRET_ACCESS_KEY=K005XGle8aqHtbey2+8O4hMmEbPPqLA
B2_BUCKET=clonekapapi
B2_REGION=us-east-005
```

### 2. Servidor Proxy CORS

CloneKap incluye un servidor proxy para manejar CORS con Backblaze B2:

- **Proxy de archivos**: `/api/proxy/file/:key`
- **Proxy de upload**: `/api/proxy/upload/:key`

Esto permite que el frontend acceda a los archivos de B2 sin problemas de CORS.

### 3. Estructura de Archivos

Los archivos se organizan de la siguiente manera en tu bucket:

```
clonekapapi/
├── uploads/
│   └── {userId}/
│       ├── media/
│       ├── video/
│       └── audio/
├── renders/
│   └── {projectId}/
│       └── {renderId}.mp4
├── transcriptions/
│   └── {projectId}/
│       ├── {transcriptionId}.vtt
│       └── {transcriptionId}.json
└── tts/
    └── {projectId}/
        └── {ttsJobId}.mp3
```

## 🧪 Pruebas

### 1. Probar Conexión

```bash
npm run test:b2
```

### 2. Probar Upload

```bash
# Subir un archivo de prueba
curl -X POST http://localhost:4000/api/upload-url \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fileName": "test.mp4", "contentType": "video/mp4", "fileType": "video"}'
```

### 3. Probar Descarga

```bash
# Descargar un archivo
curl http://localhost:4000/api/proxy/file/your-file-key
```

## 🔧 Configuración Avanzada

### 1. Configurar CORS en Backblaze B2 (Opcional)

Si quieres configurar CORS directamente en Backblaze B2:

1. Ve a tu bucket en el panel de Backblaze B2
2. Ve a "CORS Rules"
3. Añade la siguiente regla:

```json
{
  "corsRuleName": "CloneKap CORS",
  "allowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
  "allowedOperations": ["s3_put", "s3_get"],
  "allowedHeaders": ["*"],
  "maxAgeSeconds": 3600
}
```

### 2. Configurar Lifecycle Rules

Para optimizar costos, puedes configurar reglas de lifecycle:

1. Ve a "Lifecycle Rules" en tu bucket
2. Configura reglas para archivos temporales:

```json
{
  "ruleName": "Delete temp files",
  "filePrefix": "temp/",
  "daysFromHidingToDeleting": 1
}
```

### 3. Configurar Notificaciones

Para recibir notificaciones de eventos del bucket:

1. Ve a "Notifications" en tu bucket
2. Configura webhooks para eventos importantes

## 🚨 Solución de Problemas

### Error: "Access Denied"

- Verifica que las credenciales sean correctas
- Asegúrate de que la clave tenga permisos de lectura/escritura
- Verifica que el bucket existe y es accesible

### Error: "CORS not allowed"

- El proxy CORS de CloneKap debería manejar esto automáticamente
- Si persiste, verifica la configuración de CORS en el backend

### Error: "Bucket not found"

- Verifica que el nombre del bucket sea correcto
- Asegúrate de que estés usando la región correcta

### Error: "Signature does not match"

- Verifica que la Application Key sea correcta
- Asegúrate de que no haya espacios extra en las credenciales

## 📊 Monitoreo

### 1. Uso de Almacenamiento

Puedes monitorear el uso de almacenamiento en el panel de Backblaze B2:

- Ve a "Reports" → "Storage"
- Selecciona tu bucket
- Revisa el uso por período

### 2. Logs de API

Para monitorear las llamadas a la API:

- Ve a "Reports" → "API Usage"
- Revisa las llamadas por endpoint

### 3. Costos

- Ve a "Billing" para revisar costos
- Configura alertas de facturación si es necesario

## 🔒 Seguridad

### 1. Rotar Credenciales

- Rota las Application Keys regularmente
- Usa diferentes keys para diferentes entornos

### 2. Restricciones de IP

- Configura restricciones de IP si es necesario
- Usa VPC endpoints para mayor seguridad

### 3. Encriptación

- Habilita encriptación en reposo
- Usa HTTPS para todas las comunicaciones

## 📈 Escalabilidad

### 1. CDN

Para mejor rendimiento global:

- Configura un CDN delante de B2
- Usa CloudFlare o similar

### 2. Múltiples Regiones

- Considera usar múltiples buckets en diferentes regiones
- Implementa replicación si es necesario

### 3. Caching

- Implementa caching en el proxy CORS
- Usa Redis para cache de URLs firmadas

## 🎯 Próximos Pasos

1. **Probar la conexión**: `npm run test:b2`
2. **Ejecutar la aplicación**: `npm run dev`
3. **Subir un archivo de prueba** desde el frontend
4. **Verificar que se guarda** en Backblaze B2
5. **Probar la descarga** del archivo

¡Tu configuración de Backblaze B2 está lista para usar con CloneKap! 🚀
