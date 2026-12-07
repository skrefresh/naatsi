CREATE TABLE public.shared_answers (
  id text PRIMARY KEY,
  question text NOT NULL,
  answer_markdown text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  perspectives jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid
);
REVOKE ALL ON public.shared_answers FROM public, anon, authenticated;
GRANT SELECT ON public.shared_answers TO anon, authenticated;
GRANT ALL ON public.shared_answers TO service_role;
ALTER TABLE public.shared_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read shared answers by slug" ON public.shared_answers
  FOR SELECT TO anon, authenticated
  USING (true);
CREATE INDEX shared_answers_created ON public.shared_answers (created_at DESC);
