CREATE TABLE content_calendar (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  week_of     date NOT NULL,   -- lunes de la semana, ej. 2025-01-06
  -- array de posts: [{ day, time, caption, hashtags, platforms, scheduled_at, published_at, approval_token }]
  posts       jsonb NOT NULL DEFAULT '[]',
  status      text NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending','approved','published')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, week_of)
);

CREATE INDEX idx_content_calendar_business_id ON content_calendar(business_id);
CREATE INDEX idx_content_calendar_week_of     ON content_calendar(week_of DESC);
