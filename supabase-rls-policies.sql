-- =============================================
-- Supabase Row Level Security (RLS) Policies
-- Run this script AFTER the initial schema setup
-- when you're ready to enable security for production
-- =============================================

-- =============================================
-- 1. ENABLE RLS ON ALL TABLES
-- =============================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logbook_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 2. USERS TABLE POLICIES
-- =============================================

-- Anyone can read public user profiles
CREATE POLICY "Users are viewable by everyone" ON public.users
  FOR SELECT USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid()::text = firebase_uid);

-- Users can insert their own profile (during signup)
CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid()::text = firebase_uid);

-- =============================================
-- 3. INTERNSHIPS TABLE POLICIES
-- =============================================

-- Anyone can view active internships
CREATE POLICY "Active internships are viewable by everyone" ON public.internships
  FOR SELECT USING (status = 'active' OR EXISTS (
    SELECT 1 FROM public.users WHERE id = company_id AND firebase_uid = auth.uid()::text
  ));

-- Only companies can create internships
CREATE POLICY "Companies can create internships" ON public.internships
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = company_id AND role = 'company' AND firebase_uid = auth.uid()::text
  ));

-- Companies can update their own internships
CREATE POLICY "Companies can update own internships" ON public.internships
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = company_id AND firebase_uid = auth.uid()::text
  ));

-- Companies can delete their own internships
CREATE POLICY "Companies can delete own internships" ON public.internships
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = company_id AND firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 4. APPLICATIONS TABLE POLICIES
-- =============================================

-- Students can view their own applications
CREATE POLICY "Students can view own applications" ON public.applications
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Companies can view applications to their internships
CREATE POLICY "Companies can view applications to their internships" ON public.applications
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.internships i 
    JOIN public.users u ON i.company_id = u.id 
    WHERE i.id = internship_id AND u.firebase_uid = auth.uid()::text
  ));

-- Students can create applications
CREATE POLICY "Students can create applications" ON public.applications
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND role = 'student' AND firebase_uid = auth.uid()::text
  ));

-- Students can update their own applications (e.g., withdraw)
CREATE POLICY "Students can update own applications" ON public.applications
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Companies can update application status
CREATE POLICY "Companies can update application status" ON public.applications
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.internships i 
    JOIN public.users u ON i.company_id = u.id 
    WHERE i.id = internship_id AND u.firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 5. LOGBOOK ENTRIES TABLE POLICIES
-- =============================================

-- Students can view their own logbook entries
CREATE POLICY "Students can view own logbook" ON public.logbook_entries
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Faculty can view all student logbooks (for their institution - simplified here)
CREATE POLICY "Faculty can view student logbooks" ON public.logbook_entries
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.users WHERE role = 'faculty' AND firebase_uid = auth.uid()::text
  ));

-- Students can create their own logbook entries
CREATE POLICY "Students can create logbook entries" ON public.logbook_entries
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND role = 'student' AND firebase_uid = auth.uid()::text
  ));

-- Students can update their own logbook entries
CREATE POLICY "Students can update own logbook" ON public.logbook_entries
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Students can delete their own logbook entries
CREATE POLICY "Students can delete own logbook" ON public.logbook_entries
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 6. ASSIGNMENTS TABLE POLICIES
-- =============================================

-- Students can view assignments assigned to them
CREATE POLICY "Students can view their assignments" ON public.assignments
  FOR SELECT USING (
    student_id IS NULL OR EXISTS (
      SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
    ) OR EXISTS (
      SELECT 1 FROM public.users WHERE id = faculty_id AND firebase_uid = auth.uid()::text
    )
  );

-- Faculty can create assignments
CREATE POLICY "Faculty can create assignments" ON public.assignments
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = faculty_id AND role = 'faculty' AND firebase_uid = auth.uid()::text
  ));

-- Faculty can update their own assignments
CREATE POLICY "Faculty can update own assignments" ON public.assignments
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = faculty_id AND firebase_uid = auth.uid()::text
  ));

-- Faculty can delete their own assignments
CREATE POLICY "Faculty can delete own assignments" ON public.assignments
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = faculty_id AND firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 7. SUBMISSIONS TABLE POLICIES
-- =============================================

-- Students can view their own submissions
CREATE POLICY "Students can view own submissions" ON public.submissions
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Faculty can view submissions for their assignments
CREATE POLICY "Faculty can view submissions for their assignments" ON public.submissions
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.assignments a 
    JOIN public.users u ON a.faculty_id = u.id 
    WHERE a.id = assignment_id AND u.firebase_uid = auth.uid()::text
  ));

-- Students can create submissions
CREATE POLICY "Students can create submissions" ON public.submissions
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND role = 'student' AND firebase_uid = auth.uid()::text
  ));

-- Students can update their own submissions
CREATE POLICY "Students can update own submissions" ON public.submissions
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = student_id AND firebase_uid = auth.uid()::text
  ));

-- Faculty can update submissions (for grading)
CREATE POLICY "Faculty can grade submissions" ON public.submissions
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.assignments a 
    JOIN public.users u ON a.faculty_id = u.id 
    WHERE a.id = assignment_id AND u.firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 8. NOTIFICATIONS TABLE POLICIES
-- =============================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = user_id AND firebase_uid = auth.uid()::text
  ));

-- System/authenticated users can create notifications
CREATE POLICY "Authenticated can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = user_id AND firebase_uid = auth.uid()::text
  ));

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications" ON public.notifications
  FOR DELETE USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = user_id AND firebase_uid = auth.uid()::text
  ));

-- =============================================
-- 9. STORAGE BUCKET POLICIES
-- Run these in your Supabase dashboard under Storage > Policies
-- =============================================

-- Create storage buckets if they don't exist
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('assignments', 'assignments', false);

-- Note: Storage policies are managed in the Supabase dashboard
-- Go to Storage > Select bucket > Policies tab

-- For avatars (public bucket):
-- SELECT: Allow anyone to view avatars
-- INSERT/UPDATE: Allow authenticated users to upload their own avatar

-- For resumes (private bucket):
-- SELECT: Allow authenticated users to view their own resume, companies to view applicant resumes
-- INSERT/UPDATE: Allow students to upload their own resume

-- For assignments (private bucket):
-- SELECT: Allow students and faculty to view submissions
-- INSERT/UPDATE: Allow students to submit files
