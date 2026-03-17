-- No tiene RLS — solo accesible via service role en los webhooks
CREATE TABLE onboarding_sessions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number   varchar(20) UNIQUE NOT NULL,   -- E.164, ej. +50688887777
  step           varchar(20) NOT NULL DEFAULT 'start',
  -- 'start' | 'name' | 'type' | 'tone' | 'description' | 'complete'
  collected_data jsonb DEFAULT '{}',
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_onboarding_phone ON onboarding_sessions(phone_number);
