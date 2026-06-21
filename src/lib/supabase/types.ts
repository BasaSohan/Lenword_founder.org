export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type StartupStage = "idea" | "validation" | "mvp" | "early_revenue";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  company_name: string | null;
  role: string;
  plan: string;
  reports_used: number;
  reports_limit: number;
  onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: string;
  status: string;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface Credit {
  id: string;
  user_id: string;
  balance: number;
  total_used: number;
  created_at: string;
  updated_at: string;
}

export interface Startup {
  id: string;
  user_id: string;
  name: string;
  website: string | null;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  stage?: StartupStage | null;
  industry?: string | null;
  tagline?: string | null;
}

export interface QuestionnaireResponse {
  id: string;
  startup_id: string;
  user_id: string;
  problem_statement: string | null;
  problem_target_audience: string | null;
  problem_urgency: string | null;
  problem_evidence: string | null;
  solution_description: string | null;
  solution_unique_value: string | null;
  solution_how_it_works: string | null;
  solution_unfair_advantage: string | null;
  market_tam_size: string | null;
  market_sam_size: string | null;
  market_som_size: string | null;
  market_growth_rate: string | null;
  market_timing_why_now: string | null;
  icp_description: string | null;
  customer_segments: string | null;
  customer_interviews_done: number | null;
  customer_evidence: string | null;
  customer_pain_intensity: string | null;
  business_model: string | null;
  pricing_model: string | null;
  price_point: string | null;
  revenue_current: string | null;
  unit_economics: string | null;
  main_competitors: string | null;
  competitive_advantages: string | null;
  market_differentiation: string | null;
  defensibility_moat: string | null;
  founders_description: string | null;
  team_size: number | null;
  relevant_experience: string | null;
  advisors: string | null;
  team_gaps: string | null;
  current_users: number | null;
  revenue_monthly: string | null;
  growth_rate: string | null;
  key_milestones: string | null;
  notable_customers: string | null;
  funding_raised: string | null;
  current_investors: string | null;
  funding_seeking: string | null;
  use_of_funds: string | null;
  runway_months: number | null;
  current_section: number;
  is_complete: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ValidationReport {
  id: string;
  startup_id: string;
  user_id: string;
  version: number;
  overall_score: number | null;
  fatal_flaw: string | null;
  verdict: string | null;
  dimension_scores: Json | null;
  detailed_analysis: Json | null;
  fix_recommendations: Json | null;
  wrong_assumptions: Json | null;
  failure_risks: Json | null;
  next_moves: Json | null;
  
  // Frontend backward-compatibility fields
  problem_validation?: Json | null;
  customer_specificity?: Json | null;
  market_validation?: Json | null;
  monetization_validation?: Json | null;
  competitive_landscape?: Json | null;
  execution_feasibility?: Json | null;
  why_it_will_fail?: Json | null;
  ai_model_used?: string | null;
  tokens_used?: number | null;
  processing_time_ms?: number | null;
  composite_score?: number | null;

  created_at: string;
  updated_at: string;
}

export interface ReportHistory {
  id: string;
  report_id: string;
  previous_data: Json;
  changed_at: string;
}

export interface AILog {
  id: string;
  report_id: string;
  user_id: string;
  model_used: string | null;
  prompt: string | null;
  response: string | null;
  tokens_used: number | null;
  processing_time_ms: number | null;
  success: boolean;
  error_message: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Json | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      subscriptions: { Row: Subscription; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      credits: { Row: Credit; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      startups: { Row: Startup; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      questionnaire_responses: { Row: QuestionnaireResponse; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      validation_reports: { Row: ValidationReport; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      report_history: { Row: ReportHistory; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      ai_logs: { Row: AILog; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      activity_logs: { Row: ActivityLog; Insert: Record<string, unknown>; Update: Record<string, unknown> };
    };
  };
}
