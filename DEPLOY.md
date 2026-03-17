# Deploy Guide — el crew ai

## 1. Vercel (App Next.js)

### Preparar

```bash
npm run build   # verificar que no hay errores TypeScript
```

### Deploy

1. Conectar repo en [vercel.com](https://vercel.com)
2. Framework: Next.js (detectado automáticamente)
3. En **Environment Variables**, agregar todas las del `.env.example`
   - Asegurarse de actualizar `NEXT_PUBLIC_APP_URL` con el dominio real
   - Actualizar `GOOGLE_REDIRECT_URI` con el dominio de producción

### Post-deploy

- Actualizar Supabase Auth → Redirect URLs: agregar `https://tu-dominio.com/login/confirm`
- Actualizar Google Cloud Console → OAuth Redirect URI: `https://tu-dominio.com/api/auth/google/callback`
- Actualizar Meta → Webhook URL: `https://tu-dominio.com/api/webhooks/whatsapp`

---

## 2. Supabase (Base de datos)

1. Ejecutar todas las migraciones en el SQL Editor (orden: 001 → 008)
2. En Authentication → Email Templates, personalizar el magic link en español:

```
Asunto: Tu enlace de acceso a el crew ai

Hola,

Hacé clic en el enlace para entrar a el crew ai:
{{ .ConfirmationURL }}

Este enlace vence en 1 hora y solo funciona una vez.

— el crew ai
```

3. En Storage → Create bucket `business-logos` (público)

---

## 3. n8n en EasyPanel

### Instalar n8n

1. En EasyPanel → New Service → Template → n8n
2. Configurar variables de entorno:
   - `N8N_BASIC_AUTH_ACTIVE=true`
   - `N8N_BASIC_AUTH_USER=admin`
   - `N8N_BASIC_AUTH_PASSWORD=<contraseña segura>`
   - `WEBHOOK_URL=https://n8n.tu-dominio.com`
3. Configurar dominio personalizado para n8n

### Configurar workflows

Ver `n8n-workflows/README.md` para los 6 workflows a crear manualmente.

Variables de entorno en n8n (Settings → Environment Variables):
- `APP_URL=https://tu-dominio.com`
- `N8N_API_KEY=<misma clave que en .env>`
- `SUPABASE_URL=<URL de Supabase>`
- `SUPABASE_SERVICE_ROLE_KEY=<service role key>`

---

## 4. Meta WhatsApp Business API

### Configuración del WABA

1. Ir a developers.facebook.com → Tu app → WhatsApp → Getting Started
2. Agregar número de teléfono de producción
3. Verificar webhook:
   - URL: `https://tu-dominio.com/api/webhooks/whatsapp`
   - Verify Token: el valor de `META_WEBHOOK_VERIFY_TOKEN`
4. Suscribir a eventos: `messages`, `message_deliveries`, `message_reads`

### System User Token

1. En Business Settings → System Users → Crear system user con rol Admin
2. Generar token con permisos: `whatsapp_business_messaging`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`
3. Copiar token en `META_WHATSAPP_TOKEN`

---

## 5. Google Cloud Console (Producción)

1. En OAuth Consent Screen → Estado: "En producción" (requiere verificación de Google si va a más de 100 usuarios)
2. Actualizar Authorized Redirect URI con el dominio de producción
3. Para evitar la pantalla de "app no verificada": solicitar verificación de Google

---

## 6. Onvo Pay

1. Crear cuenta en [onvo.me](https://onvo.me)
2. Crear producto/suscripción mensual
3. Configurar webhook en Onvo dashboard:
   - URL: `https://tu-dominio.com/api/webhooks/onvo`
   - Eventos: `payment.succeeded`, `payment.failed`, `subscription.cancelled`
4. Copiar keys en las variables de entorno

---

## Checklist de deploy

- [ ] `npm run build` sin errores
- [ ] Variables de entorno en Vercel configuradas
- [ ] Migraciones de Supabase ejecutadas
- [ ] RLS verificado (probar con usuario de prueba)
- [ ] Webhook de Meta verificado (GET con hub.challenge)
- [ ] Magic link de auth funciona end-to-end
- [ ] Mensaje de WhatsApp enviado y recibido
- [ ] n8n conectado y workflows activos
- [ ] Onvo Pay configurado y webhook funcionando

---

## Monitoreo

- **Vercel** → Functions → Logs (errores de Next.js)
- **Supabase** → Database → Logs (queries y errores)
- **n8n** → Executions (historial de workflows)
- **Meta** → Webhook Logs en el dashboard de la app
