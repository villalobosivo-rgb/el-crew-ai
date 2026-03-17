CREATE TABLE businesses (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name             text NOT NULL,
  type             text NOT NULL,          -- 'restaurante' | 'salon' | 'tienda' | 'clinica' | 'otro'
  tone             text NOT NULL,          -- 'profesional' | 'casual' | 'divertido'
  description      text,
  logo_url         text,
  products_info    text,
  faqs             jsonb  DEFAULT '[]',
  keywords         text[] DEFAULT '{}',
  phone_whatsapp   text NOT NULL,          -- número del dueño en E.164, ej. +50688887777
  status           text NOT NULL DEFAULT 'trial'
                     CHECK (status IN ('trial','active','paused','cancelled')),
  trial_ends_at    timestamptz,
  onvo_customer_id text,
  onvo_loop_id     text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_businesses_owner_id   ON businesses(owner_id);
CREATE INDEX idx_businesses_status     ON businesses(status);
CREATE INDEX idx_businesses_phone      ON businesses(phone_whatsapp);
