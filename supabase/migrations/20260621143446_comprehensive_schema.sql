-- 1. Extend profiles
CREATE TABLE IF NOT EXISTS public.profiles (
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

-- 2. Subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Credits
CREATE TABLE IF NOT EXISTS public.credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER DEFAULT 0,
  total_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Startups
CREATE TABLE IF NOT EXISTS public.startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  tagline TEXT,
  industry TEXT,
  stage TEXT,
  website TEXT,
  logo_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Questionnaire Responses (Restored to match frontend)
CREATE TABLE IF NOT EXISTS public.questionnaire_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_statement TEXT,
  problem_target_audience TEXT,
  problem_urgency TEXT,
  problem_evidence TEXT,
  solution_description TEXT,
  solution_unique_value TEXT,
  solution_how_it_works TEXT,
  solution_unfair_advantage TEXT,
  market_tam_size TEXT,
  market_sam_size TEXT,
  market_som_size TEXT,
  market_growth_rate TEXT,
  market_timing_why_now TEXT,
  icp_description TEXT,
  customer_segments TEXT,
  customer_interviews_done INTEGER DEFAULT 0,
  customer_evidence TEXT,
  customer_pain_intensity TEXT,
  business_model TEXT,
  pricing_model TEXT,
  price_point TEXT,
  revenue_current TEXT,
  unit_economics TEXT,
  main_competitors TEXT,
  competitive_advantages TEXT,
  market_differentiation TEXT,
  defensibility_moat TEXT,
  founders_description TEXT,
  team_size INTEGER DEFAULT 1,
  relevant_experience TEXT,
  advisors TEXT,
  team_gaps TEXT,
  current_users INTEGER DEFAULT 0,
  revenue_monthly TEXT,
  growth_rate TEXT,
  key_milestones TEXT,
  notable_customers TEXT,
  funding_raised TEXT,
  current_investors TEXT,
  funding_seeking TEXT,
  use_of_funds TEXT,
  runway_months INTEGER,
  current_section INTEGER DEFAULT 1,
  is_complete BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  version INTEGER DEFAULT 1,
  overall_score INTEGER,
  fatal_flaw TEXT,
  verdict TEXT,
  dimension_scores JSONB,
  detailed_analysis JSONB,
  fix_recommendations JSONB,
  wrong_assumptions JSONB,
  failure_risks JSONB,
  next_moves JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Report History
CREATE TABLE IF NOT EXISTS public.report_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
  previous_data JSONB NOT NULL,
  changed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. AI Logs
CREATE TABLE IF NOT EXISTS public.ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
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

-- 9. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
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

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reports_own" ON public.reports FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.report_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "report_history_own" ON public.report_history FOR SELECT USING (
  report_id IN (SELECT id FROM public.reports WHERE user_id = auth.uid())
);

ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_logs_own" ON public.ai_logs FOR ALL USING (auth.uid() = user_id);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity_logs_own" ON public.activity_logs FOR ALL USING (auth.uid() = user_id);
