export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type StartupStage = "idea" | "validation" | "mvp" | "early_revenue";
export type ProblemUrgency = "critical" | "important" | "nice-to-have";
export type ReportStatus = "generating" | "ready" | "failed";
export type InvestorGrade = "A+" | "A" | "A-" | "B+" | "B" | "B-" | "C" | "D";
export type UserPlan = "free" | "pro" | "scale";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  company_name: string | null;
  role: string;
  plan: UserPlan;
  reports_used: number;
  reports_limit: number;
  onboarded: boolean;
  created_at: string;
  updated_at: string;
}

export interface Startup {
  id: string;
  user_id: string;
  name: string;
  tagline: string | null;
  industry: string | null;
  stage: StartupStage | null;
  website: string | null;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuestionnaireResponse {
  id: string;
  startup_id: string;
  user_id: string;
  problem_statement: string | null;
  problem_target_audience: string | null;
  problem_urgency: ProblemUrgency | null;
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

export interface Risk {
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  mitigation: string;
}

export interface Recommendation {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  effort: "high" | "medium" | "low";
  timeframe: string;
}

export interface MarketInsights {
  tam: string;
  competition_level: "very_high" | "high" | "medium" | "low";
  timing_score: number;
  notes: string;
}

export interface ValidationReport {
  id: string;
  startup_id: string;
  user_id: string;
  questionnaire_id: string | null;
  composite_score: number | null;
  verdict: string | null;
  fatal_flaw: string | null;
  dimension_scores: Json | null;
  problem_validation: Json | null;
  customer_specificity: Json | null;
  market_validation: Json | null;
  monetization_validation: Json | null;
  competitive_landscape: Json | null;
  execution_feasibility: Json | null;
  wrong_assumptions: Json | null;
  why_it_will_fail: Json | null;
  next_moves: Json | null;
  version: number;
  status: ReportStatus;
  generation_error: string | null;
  ai_model_used: string | null;
  tokens_used: number | null;
  processing_time_ms: number | null;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      startups: { Row: Startup; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      questionnaire_responses: {
        Row: QuestionnaireResponse;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      validation_reports: {
        Row: ValidationReport;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
    };
  };
}
