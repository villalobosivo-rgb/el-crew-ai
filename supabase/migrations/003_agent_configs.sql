CREATE TABLE agent_configs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id         uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  agent_name          text NOT NULL CHECK (agent_name IN ('carmen','marcos')),
  is_active           boolean NOT NULL DEFAULT false,
  settings            jsonb DEFAULT '{}',
  -- Tokens OAuth cifrados con AES-256-CBC antes de guardar
  gmail_token         jsonb,               -- { ciphertext: "ivHex:encHex" }
  gmail_email         text,                -- correo del dueño en Gmail
  meta_token          text,                -- page access token cifrado
  meta_page_id        text,
  meta_ig_id          text,
  daily_summary_time  time DEFAULT '07:30',
  weekly_report_day   text DEFAULT 'friday',
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, agent_name)
);

CREATE INDEX idx_agent_configs_business_id ON agent_configs(business_id);
