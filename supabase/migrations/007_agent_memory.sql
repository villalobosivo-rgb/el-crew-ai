CREATE TABLE agent_memory (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  agent_name  text NOT NULL CHECK (agent_name IN ('carmen','marcos')),
  content     text NOT NULL,
  embedding   vector(1536),
  metadata    jsonb DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_memory_business_id ON agent_memory(business_id);

-- Índice para búsqueda de similitud vectorial (distancia coseno)
CREATE INDEX idx_agent_memory_embedding ON agent_memory
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);
