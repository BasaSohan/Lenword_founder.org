-- Run each statement ONE BY ONE in Supabase SQL Editor (Dashboard > SQL Editor)
-- Copy, paste, and Execute. Do ALL of them.

-- 1. Add missing columns to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plan TEXT DEFAULT 'free';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS reports_used INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS reports_limit INTEGER DEFAULT 1;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarded BOOLEAN DEFAULT FALSE;

-- 2. Fix startups (add missing columns)
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Add RLS to startups
ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "startups_own" ON public.startups;
CREATE POLICY "startups_own" ON public.startups FOR ALL USING (auth.uid() = user_id);

-- 4. Fix questionnaire_responses (add all 9 sections + missing columns)
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS problem_statement TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS problem_target_audience TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS problem_urgency TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS problem_evidence TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS solution_description TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS solution_unique_value TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS solution_how_it_works TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS solution_unfair_advantage TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_tam_size TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_sam_size TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_som_size TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_growth_rate TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_timing_why_now TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS icp_description TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS customer_segments TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS customer_interviews_done INTEGER DEFAULT 0;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS customer_evidence TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS customer_pain_intensity TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS business_model TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS pricing_model TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS price_point TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS revenue_current TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS unit_economics TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS main_competitors TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS competitive_advantages TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS market_differentiation TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS defensibility_moat TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS founders_description TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS team_size INTEGER DEFAULT 1;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS relevant_experience TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS advisors TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS team_gaps TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS current_users INTEGER DEFAULT 0;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS revenue_monthly TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS growth_rate TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS key_milestones TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS notable_customers TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS funding_raised TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS current_investors TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS funding_seeking TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS use_of_funds TEXT;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS runway_months INTEGER;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS current_section INTEGER DEFAULT 1;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS is_complete BOOLEAN DEFAULT FALSE;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE public.questionnaire_responses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 5. Add RLS to questionnaire_responses
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "questionnaire_own" ON public.questionnaire_responses;
CREATE POLICY "questionnaire_own" ON public.questionnaire_responses FOR ALL USING (auth.uid() = user_id);

-- 6. Fix validation_reports (add all missing columns)
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS composite_score INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_problem INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_market INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_product INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_team INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_traction INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS score_business_model INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS investor_readiness_grade TEXT;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS executive_summary TEXT;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS startup_snapshot JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS swot_strengths JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS swot_weaknesses JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS swot_opportunities JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS swot_threats JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS risks JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS recommendations JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS market_insights JSONB;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'generating';
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS generation_error TEXT;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS ai_model_used TEXT;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS tokens_used INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS processing_time_ms INTEGER;
ALTER TABLE public.validation_reports ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 7. Add RLS to validation_reports
ALTER TABLE public.validation_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "reports_own" ON public.validation_reports;
CREATE POLICY "reports_own" ON public.validation_reports FOR ALL USING (auth.uid() = user_id);

-- 8. Indexes
CREATE INDEX IF NOT EXISTS idx_startups_user_id ON public.startups(user_id);
CREATE INDEX IF NOT EXISTS idx_questionnaire_startup_id ON public.questionnaire_responses(startup_id);
CREATE INDEX IF NOT EXISTS idx_questionnaire_user_id ON public.questionnaire_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_startup_id ON public.validation_reports(startup_id);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.validation_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.validation_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.validation_reports(created_at DESC);

-- 9. Create the auto-profile trigger (CRITICAL for signup to work)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', SPLIT_PART(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
