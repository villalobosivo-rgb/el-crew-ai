// ─── Negocio ──────────────────────────────────────────────────────────────────

export type BusinessStatus = "trial" | "active" | "paused" | "cancelled";
export type BusinessType = "restaurante" | "salon" | "tienda" | "clinica" | "otro";
export type BusinessTone = "profesional" | "casual" | "divertido";

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  type: BusinessType;
  tone: BusinessTone;
  description: string | null;
  logo_url: string | null;
  products_info: string | null;
  faqs: FAQ[];
  keywords: string[];
  phone_whatsapp: string;
  status: BusinessStatus;
  trial_ends_at: string | null;
  onvo_customer_id: string | null;
  onvo_loop_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

// ─── Agentes ──────────────────────────────────────────────────────────────────

export type AgentName = "carmen" | "marcos";

export interface AgentConfig {
  id: string;
  business_id: string;
  agent_name: AgentName;
  is_active: boolean;
  settings: Record<string, unknown>;
  gmail_token: { ciphertext: string } | null;
  gmail_email: string | null;
  meta_token: string | null;
  meta_page_id: string | null;
  meta_ig_id: string | null;
  daily_summary_time: string;
  weekly_report_day: string;
  created_at: string;
  updated_at: string;
}

// ─── Actividad ────────────────────────────────────────────────────────────────

export type ActivityStatus = "completed" | "pending_approval" | "failed";

export type ActionType =
  | "daily_summary"
  | "email_draft"
  | "email_sent"
  | "post_proposal"
  | "post_published"
  | "weekly_report"
  | "trial_reminder";

export interface ActivityLog {
  id: string;
  business_id: string;
  agent_name: AgentName;
  action_type: ActionType;
  description: string;
  metadata: Record<string, unknown>;
  status: ActivityStatus;
  approval_token: string | null;
  approved_at: string | null;
  created_at: string;
}

// ─── Calendario de contenido ─────────────────────────────────────────────────

export type CalendarStatus = "pending" | "approved" | "published";

export interface ContentPost {
  index: number;
  day: string;
  time: string;
  caption: string;
  hashtags: string[];
  platforms: ("instagram" | "facebook")[];
  image_suggestion: string;
  scheduled_at: string;
  published_at: string | null;
  approval_token: string | null;
}

export interface ContentCalendar {
  id: string;
  business_id: string;
  week_of: string;
  posts: ContentPost[];
  status: CalendarStatus;
  created_at: string;
  updated_at: string;
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

export type OnboardingStep =
  | "start"
  | "name"
  | "type"
  | "tone"
  | "description"
  | "complete";

export interface OnboardingSession {
  id: string;
  phone_number: string;
  step: OnboardingStep;
  collected_data: {
    name?: string;
    type?: string;
    tone?: string;
    description?: string;
  };
  created_at: string;
  updated_at: string;
}

// ─── WhatsApp ─────────────────────────────────────────────────────────────────

export interface WhatsAppMessage {
  from: string;
  id: string;
  timestamp: string;
  text?: { body: string };
  type: string;
}

export interface WhatsAppWebhookBody {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: { phone_number_id: string };
        messages?: WhatsAppMessage[];
        statuses?: unknown[];
      };
      field: string;
    }>;
  }>;
}
