-- Migration: create_sparky_user_backups
-- Version: 20261220233759
-- Strict per-user RLS backup table for Sparky Electrician Tutor cloud sync.

CREATE TABLE IF NOT EXISTS public.sparky_user_backups (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.sparky_user_backups ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.sparky_user_backups FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.sparky_user_backups TO authenticated;

CREATE POLICY "Users can view their own backup"
  ON public.sparky_user_backups
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own backup"
  ON public.sparky_user_backups
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own backup"
  ON public.sparky_user_backups
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own backup"
  ON public.sparky_user_backups
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
