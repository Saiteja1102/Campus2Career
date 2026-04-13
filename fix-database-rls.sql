-- =============================================
-- FIX: Disable RLS for Firebase Auth Compatibility
-- Run this ENTIRE script in Supabase SQL Editor
-- =============================================

-- 1. DISABLE RLS ON ALL TABLES
ALTER TABLE IF EXISTS public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.internships DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.applications DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.logbook_entries DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.submissions DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notifications DISABLE ROW LEVEL SECURITY;

-- 2. DROP ALL EXISTING POLICIES (they use auth.uid() which doesn't work with Firebase)
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname, tablename
        FROM pg_policies
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- 3. STORAGE POLICIES - Allow all operations on storage buckets
-- First, check if buckets exist and create if not
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('logos', 'logos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('assignments', 'assignments', false)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies
DROP POLICY IF EXISTS "Allow all uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow all reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow all updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow all deletes" ON storage.objects;
DROP POLICY IF EXISTS "Allow resume uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow resume reads" ON storage.objects;

-- Create permissive storage policies
CREATE POLICY "Allow all uploads" ON storage.objects
FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow all reads" ON storage.objects
FOR SELECT USING (true);

CREATE POLICY "Allow all updates" ON storage.objects
FOR UPDATE USING (true);

CREATE POLICY "Allow all deletes" ON storage.objects
FOR DELETE USING (true);

-- 4. GRANT PERMISSIONS
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- 5. Verify tables exist (show what's available)
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
