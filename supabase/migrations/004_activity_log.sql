CREATE TABLE activity_log (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id      uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  agent_name       text NOT NULL CHECK (agent_name IN ('carmen','marcos')),
  action_type      text NOT NULL,   -- 'daily_summary' | 'email_draft' | 'email_sent' | 'post_proposal' | 'post_published' | 'weekly_report'
  description      text NOT NULL,
  metadata         jsonb DEFAULT '{}',
  status           text NOT NULL DEFAULT 'completed'
                     CHECK (status IN ('completed','pending_approval','failed')),
  approval_token   varchar(128) UNIQUE,   -- token de un solo uso para aprobar/rechazar
  approved_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_activity_log_business_id    ON activity_log(business_id);
CREATE INDEX idx_activity_log_agent_name     ON activity_log(agent_name);
CREATE INDEX idx_activity_log_status         ON activity_log(status);
CREATE INDEX idx_activity_log_created_at     ON activity_log(created_at DESC);
CREATE INDEX idx_activity_log_approval_token ON activity_log(approval_token)
  WHERE approval_token IS NOT NULL;
