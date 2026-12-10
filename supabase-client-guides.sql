-- Client Guides — run this in your Supabase SQL editor. Safe to re-run.
-- Needs supabase-plan-limits.sql run first (it defines enforce_pro_only()).

-- 1. Guides. One row per guide a photographer builds (e.g. "Surprise Proposal").
-- `content` holds the whole guide as JSONB — see src/lib/guides/types.ts (GuideContent).
-- Clients open it at /g/[share_token] with no login.
CREATE TABLE IF NOT EXISTS client_guides (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  session_type TEXT NOT NULL DEFAULT 'custom',
  content JSONB NOT NULL DEFAULT '{}',
  share_token TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE client_guides ENABLE ROW LEVEL SECURITY;

-- Owner-only access. No anon SELECT policy: the public /g/[token] page reads one
-- row by token through the service-role client server-side, same as quotes and contracts.
DROP POLICY IF EXISTS "Users manage their own client guides" ON client_guides;
CREATE POLICY "Users manage their own client guides" ON client_guides
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS client_guides_user_id_idx ON client_guides (user_id);

-- 2. Free plan: 2 saved guides in total. Mirrors FREE_GUIDE_LIMIT in src/lib/plan.ts.
CREATE OR REPLACE FUNCTION enforce_free_guide_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  used INT;
  user_tier TEXT;
BEGIN
  SELECT tier INTO user_tier FROM profiles WHERE id = NEW.user_id;
  IF user_tier = 'pro' THEN
    RETURN NEW;
  END IF;
  SELECT count(*) INTO used FROM client_guides WHERE user_id = NEW.user_id;
  IF used >= 2 THEN
    RAISE EXCEPTION 'free_plan_limit: 2 guides on the free plan'
      USING HINT = 'Upgrade to Pro for unlimited.';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS client_guides_free_limit ON client_guides;
CREATE TRIGGER client_guides_free_limit BEFORE INSERT ON client_guides
  FOR EACH ROW EXECUTE FUNCTION enforce_free_guide_limit();

-- 3. Pro: a photographer's own reusable guide templates.
CREATE TABLE IF NOT EXISTS guide_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  session_type TEXT NOT NULL DEFAULT 'custom',
  content JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE guide_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own guide templates" ON guide_templates;
CREATE POLICY "Users manage their own guide templates" ON guide_templates
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS guide_templates_pro_only ON guide_templates;
CREATE TRIGGER guide_templates_pro_only BEFORE INSERT ON guide_templates
  FOR EACH ROW EXECUTE FUNCTION enforce_pro_only();

-- 4. Pro: photographers' own photos on guides (cover + spot cards).
--    Public bucket, each photographer writes only inside their own folder.
INSERT INTO storage.buckets (id, name, public)
VALUES ('guide-photos', 'guide-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "guide photos: owners upload" ON storage.objects;
CREATE POLICY "guide photos: owners upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'guide-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "guide photos: owners update" ON storage.objects;
CREATE POLICY "guide photos: owners update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'guide-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "guide photos: owners delete" ON storage.objects;
CREATE POLICY "guide photos: owners delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'guide-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
