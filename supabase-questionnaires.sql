-- Questionnaires — run this in your Supabase SQL editor. Safe to re-run.
-- Needs supabase-plan-limits.sql run first (it defines enforce_pro_only()).

-- 1. Questionnaires. One row per questionnaire a photographer builds (e.g. "Wedding · Baker Building").
-- `content` holds the questions as JSONB — see src/lib/questionnaires/types.ts (QContent).
-- Clients answer at /f/[share_token] with no login. One link can collect many answers,
-- so the same questionnaire works for one couple or as a general inquiry form.
CREATE TABLE IF NOT EXISTS questionnaires (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  session_type TEXT NOT NULL DEFAULT 'custom',
  content JSONB NOT NULL DEFAULT '{}',
  share_token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE questionnaires ENABLE ROW LEVEL SECURITY;

-- Owner-only. The public /f/[token] page and the submit route use the service-role client.
DROP POLICY IF EXISTS "Users manage their own questionnaires" ON questionnaires;
CREATE POLICY "Users manage their own questionnaires" ON questionnaires
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS questionnaires_user_id_idx ON questionnaires (user_id);

-- 2. Answers. Written only by /api/questionnaires/submit (service role).
-- `answers` is a snapshot of each question's wording and the reply, so editing
-- the questionnaire later never changes what a client already sent.
CREATE TABLE IF NOT EXISTS questionnaire_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  questionnaire_id UUID REFERENCES questionnaires(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_name TEXT NOT NULL DEFAULT '',
  client_email TEXT NOT NULL DEFAULT '',
  client_phone TEXT NOT NULL DEFAULT '',
  answers JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE questionnaire_responses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read their own questionnaire answers" ON questionnaire_responses;
CREATE POLICY "Users read their own questionnaire answers" ON questionnaire_responses
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete their own questionnaire answers" ON questionnaire_responses;
CREATE POLICY "Users delete their own questionnaire answers" ON questionnaire_responses
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS questionnaire_responses_q_idx ON questionnaire_responses (questionnaire_id, created_at DESC);

-- 3. Free plan: 2 saved questionnaires in total. Mirrors FREE_QUESTIONNAIRE_LIMIT in src/lib/plan.ts.
CREATE OR REPLACE FUNCTION enforce_free_questionnaire_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  used INT;
  user_tier TEXT;
BEGIN
  SELECT tier INTO user_tier FROM profiles WHERE id = NEW.user_id;
  IF user_tier = 'pro' THEN
    RETURN NEW;
  END IF;
  SELECT count(*) INTO used FROM questionnaires WHERE user_id = NEW.user_id;
  IF used >= 2 THEN
    RAISE EXCEPTION 'free_plan_limit: 2 questionnaires on the free plan'
      USING HINT = 'Upgrade to Pro for unlimited.';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS questionnaires_free_limit ON questionnaires;
CREATE TRIGGER questionnaires_free_limit BEFORE INSERT ON questionnaires
  FOR EACH ROW EXECUTE FUNCTION enforce_free_questionnaire_limit();

-- 4. Pro: a photographer's own reusable questionnaire templates.
CREATE TABLE IF NOT EXISTS questionnaire_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  session_type TEXT NOT NULL DEFAULT 'custom',
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE questionnaire_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own questionnaire templates" ON questionnaire_templates;
CREATE POLICY "Users manage their own questionnaire templates" ON questionnaire_templates
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS questionnaire_templates_pro_only ON questionnaire_templates;
CREATE TRIGGER questionnaire_templates_pro_only BEFORE INSERT ON questionnaire_templates
  FOR EACH ROW EXECUTE FUNCTION enforce_pro_only();
