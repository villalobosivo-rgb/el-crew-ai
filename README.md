# el crew ai

SaaS costarricense de empleados de IA para pequeñas empresas. Carmen y Marcos — tus agentes con personalidad propia — gestionan emails, agenda y redes sociales, principalmente por WhatsApp.

## Stack técnico

- **Next.js 15** (App Router) + TypeScript + Tailwind CSS v4
- **Supabase** — Auth (Magic Link), PostgreSQL, pgvector
- **Claude API** (claude-sonnet-4-6) — cerebro de Carmen y Marcos
- **Meta Cloud API** — WhatsApp, Instagram, Facebook
- **Google OAuth** — Gmail + Calendar
- **Onvo Pay** — pagos recurrentes (Costa Rica)
- **n8n** — orquestación de workflows y scheduling
- **Vercel** — deploy del app

## Setup local

### 1. Clonar e instalar

```bash
git clone <repo>
cd el-crew-ai
npm install
```

### 2. Variables de entorno

```bash
cp .env.example .env.local
```

Llenar todas las claves en `.env.local`. Ver sección "Variables" abajo.

### 3. Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Activar extensión `pgvector` en el SQL Editor:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Ejecutar las migraciones en orden en el SQL Editor:
   - `supabase/migrations/001_enable_pgvector.sql`
   - `supabase/migrations/002_businesses.sql`
   - `supabase/migrations/003_agent_configs.sql`
   - `supabase/migrations/004_activity_log.sql`
   - `supabase/migrations/005_content_calendar.sql`
   - `supabase/migrations/006_onboarding_sessions.sql`
   - `supabase/migrations/007_agent_memory.sql`
   - `supabase/migrations/008_rls_policies.sql`
4. En Authentication → Settings:
   - Agregar Site URL: `http://localhost:3000`
   - Agregar Redirect URL: `http://localhost:3000/login/confirm`

### 4. Generar ENCRYPTION_KEY

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copiar el resultado en `ENCRYPTION_KEY` del `.env.local`.

### 5. Meta WhatsApp

1. Crear app en [developers.facebook.com](https://developers.facebook.com)
2. Agregar producto "WhatsApp"
3. Configurar webhook:
   - URL: `https://tu-dominio.com/api/webhooks/whatsapp`
   - Verify Token: mismo string que `META_WEBHOOK_VERIFY_TOKEN`
   - Suscribirse a: `messages`

### 6. Google OAuth

1. Ir a [console.cloud.google.com](https://console.cloud.google.com)
2. Crear proyecto → Habilitar Gmail API + Calendar API
3. Credenciales → OAuth 2.0 → Redirect URI: `http://localhost:3000/api/auth/google/callback`
4. Copiar Client ID y Secret al `.env.local`

### 7. Correr localmente

```bash
npm run dev
```

App disponible en [http://localhost:3000](http://localhost:3000)

Para probar webhooks localmente:
```bash
ngrok http 3000
# Usar la URL https de ngrok como META_WEBHOOK_VERIFY_TOKEN en el dashboard de Meta
```

---

## Variables de entorno

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (solo servidor) |
| `ANTHROPIC_API_KEY` | API key de Anthropic |
| `META_WHATSAPP_TOKEN` | System user token de WhatsApp Business |
| `META_PHONE_NUMBER_ID` | ID del número de WhatsApp |
| `META_WEBHOOK_VERIFY_TOKEN` | Token de verificación del webhook |
| `META_APP_SECRET` | App Secret de Meta (para HMAC) |
| `META_APP_ID` | App ID de Meta |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 Client ID de Google |
| `GOOGLE_CLIENT_SECRET` | OAuth 2.0 Client Secret de Google |
| `GOOGLE_REDIRECT_URI` | URI de callback de Google OAuth |
| `ONVO_PUBLIC_KEY` | Public key de Onvo Pay |
| `ONVO_SECRET_KEY` | Secret key de Onvo Pay |
| `ONVO_WEBHOOK_SECRET` | Secret para verificar webhooks de Onvo |
| `N8N_BASE_URL` | URL de tu instancia de n8n |
| `N8N_API_KEY` | Clave compartida con n8n |
| `NEXT_PUBLIC_APP_URL` | URL pública del app |
| `ENCRYPTION_KEY` | 32 bytes hex para AES-256-CBC |

---

## Arquitectura

```
WhatsApp (dueño) → /api/webhooks/whatsapp → onboarding / agentes
                                             ↓
                                        Carmen / Marcos
                                             ↓
                               Gmail / Calendar / Facebook / Instagram

n8n (scheduling) → /api/agents/carmen
                 → /api/agents/marcos

Onvo Pay → /api/webhooks/onvo → activar/pausar negocio
```

## Flujo de onboarding por WhatsApp

1. Número nuevo escribe → preguntar nombre del negocio
2. Tipo de negocio (opciones numeradas)
3. Tono del negocio (opciones numeradas)
4. Descripción breve
5. Crear negocio + Carmen + Marcos en Supabase
6. Enviar link de Onvo Pay (7 días de prueba) + link al dashboard

## Estructura de archivos clave

```
src/
├── proxy.ts              # Middleware de rutas
├── types/index.ts        # Tipos globales
├── lib/
│   ├── supabase/         # Clientes browser/server/service
│   ├── agents/           # Carmen, Marcos, system prompts
│   ├── crypto.ts         # AES-256-CBC + HMAC
│   ├── meta-whatsapp.ts  # Envío WhatsApp
│   ├── meta-social.ts    # Instagram + Facebook
│   ├── gmail.ts          # Gmail API
│   ├── google-calendar.ts
│   ├── onboarding.ts     # Máquina de estados
│   └── rate-limiter.ts
└── app/
    ├── login/            # Magic link auth
    ├── dashboard/        # 5 pantallas
    └── api/              # Webhooks + agentes + OAuth + approvals
```
