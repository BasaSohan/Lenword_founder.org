-- 1. Drop existing triggers and functions
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 2. Drop existing tables (with CASCADE to handle foreign keys)
DROP TABLE IF EXISTS public.activity_logs CASCADE;
DROP TABLE IF EXISTS public.ai_logs CASCADE;
DROP TABLE IF EXISTS public.report_history CASCADE;
DROP TABLE IF EXISTS public.reports CASCADE;
DROP TABLE IF EXISTS public.validation_reports CASCADE;
DROP TABLE IF EXISTS public.questionnaire_responses CASCADE;
DROP TABLE IF EXISTS public.startups CASCADE;
DROP TABLE IF EXISTS public.credits CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 3. Drop custom enums/types if they exist to avoid conflicts
DROP TYPE IF EXISTS public.user_role CASCADE;
DROP TYPE IF EXISTS public.startup_status CASCADE;

-- 4. Create profiles table fresh
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  company_name TEXT,
  role TEXT DEFAULT 'user',
  plan TEXT DEFAULT 'free',
  reports_used INTEGER DEFAULT 0,
  reports_limit INTEGER DEFAULT 1,
  onboarded BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create subscriptions table
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create credits table
CREATE TABLE public.credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER DEFAULT 0,
  total_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create startups table
CREATE TABLE public.startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  tagline TEXT,
  industry TEXT,
  stage TEXT,
  website TEXT,
  logo_url TEXT,
  status TEXT DEFAULT 'draft',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Create questionnaire responses table matching types.ts exactly
CREATE TABLE public.questionnaire_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Section 1: Problem
  problem_statement TEXT,
  problem_target_audience TEXT,
  problem_urgency TEXT,
  problem_evidence TEXT,
  
  -- Section 2: Solution
  solution_description TEXT,
  solution_unique_value TEXT,
  solution_how_it_works TEXT,
  solution_unfair_advantage TEXT,
  
  -- Section 3: Market
  market_tam_size TEXT,
  market_sam_size TEXT,
  market_som_size TEXT,
  market_growth_rate TEXT,
  market_timing_why_now TEXT,
  
  -- Section 4: Customers
  icp_description TEXT,
  customer_segments TEXT,
  customer_interviews_done INTEGER DEFAULT 0,
  customer_evidence TEXT,
  customer_pain_intensity TEXT,
  
  -- Section 5: Business Model
  business_model TEXT,
  pricing_model TEXT,
  price_point TEXT,
  revenue_current TEXT,
  unit_economics TEXT,
  
  -- Section 6: Competition
  main_competitors TEXT,
  competitive_advantages TEXT,
  market_differentiation TEXT,
  defensibility_moat TEXT,
  
  -- Section 7: Team
  founders_description TEXT,
  team_size INTEGER DEFAULT 1,
  relevant_experience TEXT,
  advisors TEXT,
  team_gaps TEXT,
  
  -- Section 8: Traction & stage
  current_users INTEGER DEFAULT 0,
  revenue_monthly TEXT,
  growth_rate TEXT,
  key_milestones TEXT,
  notable_customers TEXT,
  
  -- Section 9: Funding
  funding_raised TEXT,
  current_investors TEXT,
  funding_seeking TEXT,
  use_of_funds TEXT,
  runway_months INTEGER,
  
  -- Progress tracking
  current_section INTEGER DEFAULT 1,
  is_complete BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Create validation reports table matching types.ts exactly
CREATE TABLE public.validation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  questionnaire_id UUID REFERENCES public.questionnaire_responses(id) ON DELETE SET NULL,
  version INTEGER DEFAULT 1,
  status TEXT DEFAULT 'generating',
  generation_error TEXT,
  overall_score INTEGER,
  fatal_flaw TEXT,
  verdict TEXT,
  dimension_scores JSONB,
  detailed_analysis JSONB,
  fix_recommendations JSONB,
  wrong_assumptions JSONB,
  failure_risks JSONB,
  next_moves JSONB,
  
  -- Original schema fields
  score_problem INTEGER,
  score_market INTEGER,
  score_product INTEGER,
  score_team INTEGER,
  score_traction INTEGER,
  score_business_model INTEGER,
  investor_readiness_grade TEXT,
  executive_summary TEXT,
  startup_snapshot JSONB,
  swot_strengths JSONB,
  swot_weaknesses JSONB,
  swot_opportunities JSONB,
  swot_threats JSONB,
  risks JSONB,
  recommendations JSONB,
  market_insights JSONB,

  -- Frontend backward-compatibility fields (required by the frozen UI)
  problem_validation JSONB,
  customer_specificity JSONB,
  market_validation JSONB,
  monetization_validation JSONB,
  competitive_landscape JSONB,
  execution_feasibility JSONB,
  why_it_will_fail JSONB,
  ai_model_used TEXT,
  tokens_used INTEGER,
  processing_time_ms INTEGER,
  composite_score INTEGER,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Create report history table
CREATE TABLE public.report_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.validation_reports(id) ON DELETE CASCADE,
  previous_data JSONB NOT NULL,
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Create AI logs table
CREATE TABLE public.ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.validation_reports(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  model_used TEXT,
  prompt TEXT,
  response TEXT,
  tokens_used INTEGER,
  processing_time_ms INTEGER,
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Create Activity logs table
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Create the auto-profile trigger to insert user on registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', SPLIT_PART(NEW.email, '@', 1)),
    'user'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 14. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_own" ON public.profiles FOR ALL USING (auth.uid() = id);

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subscriptions_own" ON public.subscriptions FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.credits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "credits_own" ON public.credits FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "startups_own" ON public.startups FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "questionnaire_own" ON public.questionnaire_responses FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.validation_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reports_own" ON public.validation_reports FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.report_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "report_history_own" ON public.report_history FOR SELECT USING (
  report_id IN (SELECT id FROM public.validation_reports WHERE user_id = auth.uid())
);

ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_logs_own" ON public.ai_logs FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_logs_own" ON public.activity_logs FOR ALL USING (auth.uid() = user_id);
