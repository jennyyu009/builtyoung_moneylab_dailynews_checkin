-- Daily News check-ins access policies
-- Run this in Supabase SQL Editor.

ALTER TABLE public.daily_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can insert daily check-ins"
ON public.daily_checkins
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Authenticated users can select daily check-ins"
ON public.daily_checkins
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can update daily check-ins"
ON public.daily_checkins
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete daily check-ins"
ON public.daily_checkins
FOR DELETE
TO authenticated
USING (true);

-- If the table does not already have the expected columns, add them before running the policies.
-- Example:
-- CREATE TABLE IF NOT EXISTS public.daily_checkins (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   student_name TEXT NOT NULL,
--   completed BOOLEAN NOT NULL DEFAULT false,
--   news_highlight TEXT NOT NULL,
--   checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT now()
-- );
