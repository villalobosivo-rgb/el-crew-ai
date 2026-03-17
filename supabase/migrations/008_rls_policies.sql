-- Habilitar RLS en todas las tablas de negocio
ALTER TABLE businesses      ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_configs   ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log    ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_memory    ENABLE ROW LEVEL SECURITY;
-- onboarding_sessions NO tiene RLS (solo acceso via service_role en webhooks)

-- businesses: el dueño puede hacer CRUD de su propio negocio
CREATE POLICY "businesses_owner_all" ON businesses
  FOR ALL
  USING     (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- agent_configs: el dueño accede a través de su negocio
CREATE POLICY "agent_configs_owner_all" ON agent_configs
  FOR ALL
  USING (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  )
  WITH CHECK (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  );

-- activity_log: el dueño solo puede leer (los agentes escriben via service_role)
CREATE POLICY "activity_log_owner_read" ON activity_log
  FOR SELECT
  USING (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  );

-- content_calendar: el dueño puede leer y actualizar (aprobar posts)
CREATE POLICY "content_calendar_owner_all" ON content_calendar
  FOR ALL
  USING (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  )
  WITH CHECK (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  );

-- agent_memory: el dueño puede leer y agregar notas
CREATE POLICY "agent_memory_owner_all" ON agent_memory
  FOR ALL
  USING (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  )
  WITH CHECK (
    business_id IN (SELECT id FROM businesses WHERE owner_id = auth.uid())
  );
