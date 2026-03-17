# n8n Workflows — el crew ai

Estos workflows se implementan manualmente en n8n self-hosted (EasyPanel).
Todos los HTTP calls requieren el header `Authorization: Bearer {N8N_API_KEY}`.

---

## 1. carmen-daily-summary

**Propósito:** Enviar el resumen diario de emails + agenda a cada dueño.

**Trigger:** Schedule — Cron `0 13 * * 1-5`
(7:00am hora Costa Rica = 13:00 UTC, lunes a viernes)

**Flujo:**
1. **Supabase Query** — `SELECT id FROM businesses WHERE status = 'active' OR status = 'trial'`
2. **Split In Batches** — procesar un negocio a la vez
3. **HTTP Request** — POST `{APP_URL}/api/agents/carmen`
   - Headers: `Authorization: Bearer {N8N_API_KEY}`, `Content-Type: application/json`
   - Body: `{ "business_id": "{{$json.id}}", "action": "daily_summary" }`
4. **Error Handler** — si falla, guardar en log de n8n

---

## 2. marcos-weekly-calendar

**Propósito:** Generar y proponer el calendario semanal de posts.

**Trigger:** Schedule — Cron `0 14 * * 1`
(8:00am hora Costa Rica = 14:00 UTC, solo lunes)

**Flujo:**
1. **Supabase Query** — `SELECT id FROM businesses WHERE (status = 'active' OR status = 'trial') AND id IN (SELECT business_id FROM agent_configs WHERE agent_name = 'marcos' AND is_active = true)`
2. **Split In Batches**
3. **HTTP Request** — POST `{APP_URL}/api/agents/marcos`
   - Body: `{ "business_id": "{{$json.id}}", "action": "generate_calendar" }`

---

## 3. marcos-publish-post

**Propósito:** Publicar un post en el horario programado después de la aprobación.

**Trigger:** Webhook — se activa cuando `content_calendar.status` cambia a `approved`
(configurar via Supabase Database Webhooks o llamar desde la API al aprobar)

**Flujo:**
1. **Recibir webhook** con `{ business_id, calendar_id, post_index, scheduled_at }`
2. **Wait** — esperar hasta `scheduled_at` (usar nodo "Wait" con fecha específica)
3. **HTTP Request** — POST `{APP_URL}/api/agents/marcos`
   - Body: `{ "business_id": "...", "action": "publish_post", "calendar_id": "...", "post_index": 0 }`
4. **Repetir** para post_index 1 y 2 con sus respectivos tiempos

**Nota:** Crear 3 ramas paralelas con Wait nodes para los 3 posts de la semana.

---

## 4. marcos-weekly-report

**Propósito:** Enviar el reporte semanal de redes sociales.

**Trigger:** Schedule — Cron `0 23 * * 5`
(5:00pm hora Costa Rica = 23:00 UTC, solo viernes)

**Flujo:**
1. **Supabase Query** — negocios activos con Marcos activo
2. **Split In Batches**
3. **HTTP Request** — POST `{APP_URL}/api/agents/marcos`
   - Body: `{ "business_id": "{{$json.id}}", "action": "weekly_report" }`

---

## 5. trial-reminder

**Propósito:** Avisar a dueños cuando su prueba está por vencer.

**Trigger:** Schedule — Cron `0 14 * * *`
(8:00am hora Costa Rica, todos los días)

**Flujo:**
1. **Supabase Query:**
   ```sql
   SELECT id FROM businesses
   WHERE status = 'trial'
   AND trial_ends_at BETWEEN now() AND now() + interval '2 days'
   ```
2. **Split In Batches**
3. **HTTP Request** — POST `{APP_URL}/api/agents/carmen`
   - Body: `{ "business_id": "{{$json.id}}", "action": "trial_reminder" }`

---

## 6. failed-retry

**Propósito:** Reintentar acciones fallidas una sola vez.

**Trigger:** Schedule — Cron `*/5 * * * *` (cada 5 minutos)

**Flujo:**
1. **Supabase Query:**
   ```sql
   SELECT * FROM activity_log
   WHERE status = 'failed'
   AND created_at > now() - interval '1 hour'
   AND metadata->>'retried' IS NULL
   ORDER BY created_at ASC
   LIMIT 10
   ```
2. **Switch** — según `agent_name + action_type`
3. **HTTP Request** — reintento al endpoint correspondiente
4. **Supabase Update** — marcar `metadata.retried = true` para no reintentar dos veces

---

## Variables de entorno en n8n

Configurar en n8n → Settings → Environment Variables:
- `APP_URL` — URL del app (ej: https://elcrewai.com)
- `N8N_API_KEY` — misma clave que en el .env de la app
- `SUPABASE_URL` — para los nodos de Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — para las queries directas

## Instalación de n8n en EasyPanel

1. Crear nuevo servicio en EasyPanel → Template → n8n
2. Configurar variables de entorno
3. Habilitar webhook URLs en n8n Settings
4. Importar los workflows manualmente o via JSON export
