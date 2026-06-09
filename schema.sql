-- ====================================================================
-- PYTHON FOR FUN PLATFORM: HARDENED PRODUCTION DATABASE SCHEMA
-- Target Database: Supabase PostgreSQL (Standard Relational Architecture)
-- ====================================================================

-- Enable robust crypto extension for random UUID generation (Fix: uuid-ossp replaced by pgcrypto)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 1. CREATOR PROFILES TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    role TEXT NOT NULL DEFAULT 'student' CONSTRAINT chk_user_role CHECK (role IN ('student', 'mentor', 'admin')),
    xp INTEGER NOT NULL DEFAULT 0 CONSTRAINT chk_user_xp CHECK (xp >= 0),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    
    -- Username Length Constraint: 3 to 32 characters
    CONSTRAINT chk_username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 32),
    
    -- Username Format Constraint: ONLY letters, numbers, and underscores (^[a-zA-Z0-9_]+$)
    CONSTRAINT chk_username_format CHECK (username ~ '^[a-zA-Z0-9_]+$')
);

-- ====================================================================
-- 2. BLOG ARTICLES TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.blogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    summary TEXT,
    content JSONB NOT NULL,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CONSTRAINT chk_blog_status CHECK (status IN ('draft', 'pending', 'published', 'archived')),
    visibility TEXT NOT NULL DEFAULT 'public' CONSTRAINT chk_blog_visibility CHECK (visibility IN ('public', 'private', 'unlisted')),
    cover_image TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    
    -- Blog title validation constraint: 3 to 200 characters
    CONSTRAINT chk_blog_title_length CHECK (char_length(title) >= 3 AND char_length(title) <= 200)
);

-- ====================================================================
-- 3. COMMENTS SCRIPTURE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_id UUID REFERENCES public.blogs(id) ON DELETE CASCADE NOT NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'visible' CONSTRAINT chk_comment_status CHECK (status IN ('visible', 'flagged', 'hidden', 'removed')),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    
    -- Comment content validation constraint: 1 to 5000 characters
    CONSTRAINT chk_comment_content_length CHECK (char_length(content) >= 1 AND char_length(content) <= 5000)
);

-- ====================================================================
-- 4. SAVED CREATIVE BOOKMARKS (JOIN TABLE WITH DUAL PRIMARY KEYS)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.bookmarks (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,

    content_id TEXT NOT NULL,

    content_type TEXT NOT NULL
    CHECK (
        content_type IN (
            'python_code',
            'turtle_art',
            'blog',
            'project'
        )
    ),

    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,

    PRIMARY KEY (user_id, content_id, content_type)
);

-- ====================================================================
-- 5. CONTENT MODERATION AUDITING LOGS
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.moderation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    target_type TEXT NOT NULL,
    target_id UUID NOT NULL,
    action TEXT NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ====================================================================
-- PERFORMANCE & SCALABILITY INDEXES
-- ====================================================================
-- Profiles performance queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_xp ON public.profiles(xp DESC);

-- Blogs performance and unique key lookup optimization
CREATE INDEX IF NOT EXISTS idx_blogs_slug ON public.blogs(slug);
CREATE INDEX IF NOT EXISTS idx_blogs_author_id ON public.blogs(author_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status_visibility ON public.blogs(status, visibility);
CREATE INDEX IF NOT EXISTS idx_blogs_created_at ON public.blogs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_blogs_updated_at ON public.blogs(updated_at DESC);

-- Comments fetch optimization
CREATE INDEX IF NOT EXISTS idx_comments_blog_id ON public.comments(blog_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON public.comments(author_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.comments(created_at ASC);

-- Bookmarks lookups by creator and content
CREATE INDEX IF NOT EXISTS idx_bookmarks_content_id
ON public.bookmarks(content_id);

CREATE INDEX IF NOT EXISTS idx_bookmarks_content_type
ON public.bookmarks(content_type);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id
ON public.bookmarks(user_id);

-- Moderation audits tracking
CREATE INDEX IF NOT EXISTS idx_moderation_logs_moderator_id ON public.moderation_logs(moderator_id);
CREATE INDEX IF NOT EXISTS idx_moderation_logs_target ON public.moderation_logs(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_moderation_logs_created_at ON public.moderation_logs(created_at DESC);

-- ====================================================================
-- TIMESTAMP AUTO-TRIGGER FUNCTIONS & BINDINGS (updated_at)
-- ====================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Idempotent trigger deletion logic safely preventing trigger collisions on re-runs
DROP TRIGGER IF EXISTS trigger_update_profiles_timestamp ON public.profiles;
CREATE TRIGGER trigger_update_profiles_timestamp
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_blogs_timestamp ON public.blogs;
CREATE TRIGGER trigger_update_blogs_timestamp
    BEFORE UPDATE ON public.blogs
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();


-- ====================================================================
-- ROW LEVEL SECURITY (RLS) ACCESS POLICIES
-- ====================================================================

-- ----------------------------------------------------
-- 1. CREATOR PROFILES TABLE POLICIES
-- ----------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Select: Public users can read profiles (open reading)
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.profiles;
CREATE POLICY "Allow public read access to profiles" 
ON public.profiles FOR SELECT 
USING (true);

-- Insert: Authenticated users can insert ONLY their own profile row.
-- Crucial for the current frontend-controlled onboarding flow:
-- profiles.id = auth.uid()
DROP POLICY IF EXISTS "Allow authenticated users to insert their own profile" ON public.profiles;
CREATE POLICY "Allow authenticated users to insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = id);

-- Update: Users can update ONLY their own profile row.
DROP POLICY IF EXISTS "Allow users to update their own profile" ON public.profiles;
CREATE POLICY "Allow users to update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = id)
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = id);


-- ----------------------------------------------------
-- 2. BLOG ARTICLES TABLE POLICIES
-- ----------------------------------------------------
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- Select (Public/Read): Public users can read ONLY published + public blogs.
DROP POLICY IF EXISTS "Allow public read of published public blogs" ON public.blogs;
CREATE POLICY "Allow public read of published public blogs" 
ON public.blogs FOR SELECT 
USING (status = 'published' AND visibility = 'public');

-- Select (Private/Draft/Own): Authors can read all of their own blogs (including drafts/privates).
DROP POLICY IF EXISTS "Allow authors select access to own blogs" ON public.blogs;
CREATE POLICY "Allow authors select access to own blogs" 
ON public.blogs FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Insert: Authenticated users can create blogs with author matching themselves.
DROP POLICY IF EXISTS "Allow authenticated users to create blogs" ON public.blogs;
CREATE POLICY "Allow authenticated users to create blogs" 
ON public.blogs FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Update: Users can update ONLY their own blogs.
DROP POLICY IF EXISTS "Allow authors to update their own blogs" ON public.blogs;
CREATE POLICY "Allow authors to update their own blogs" 
ON public.blogs FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id)
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Delete: Users can delete ONLY their own blogs.
DROP POLICY IF EXISTS "Allow authors to delete their own blogs" ON public.blogs;
CREATE POLICY "Allow authors to delete their own blogs" 
ON public.blogs FOR DELETE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id);


-- ----------------------------------------------------
-- 3. COMMENTS TABLE POLICIES
-- ----------------------------------------------------
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Select (Public): Public users can read ONLY visible comments of published and public parent blogs.
DROP POLICY IF EXISTS "Allow public read of visible comments" ON public.comments;
CREATE POLICY "Allow public read of visible comments" 
ON public.comments FOR SELECT 
USING (
  status = 'visible'
  AND EXISTS (
    SELECT 1 FROM public.blogs 
    WHERE public.blogs.id = public.comments.blog_id 
    AND public.blogs.status = 'published' 
    AND public.blogs.visibility = 'public'
  )
);

-- Select (Own): Comment creators can select their own comments (regardless of state).
DROP POLICY IF EXISTS "Allow authors select access to own comments" ON public.comments;
CREATE POLICY "Allow authors select access to own comments" 
ON public.comments FOR SELECT 
USING (auth.uid() = author_id);

-- Insert: Authenticated users can create comments as themselves.
DROP POLICY IF EXISTS "Allow authenticated users to create comments" ON public.comments;
CREATE POLICY "Allow authenticated users to create comments" 
ON public.comments FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Update: Users can update ONLY their own comments.
DROP POLICY IF EXISTS "Allow authors to update their own comments" ON public.comments;
CREATE POLICY "Allow authors to update their own comments" 
ON public.comments FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id)
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Delete: Users can delete ONLY their own comments.
DROP POLICY IF EXISTS "Allow authors to delete their own comments" ON public.comments;
CREATE POLICY "Allow authors to delete their own comments" 
ON public.comments FOR DELETE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id);


-- ----------------------------------------------------
-- 4. SAVED CREATIVE BOOKMARKS (RLS POLICIES)
-- ----------------------------------------------------
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Select: Users can read ONLY their own bookmarks.
DROP POLICY IF EXISTS "Allow users to read their own bookmarks" ON public.bookmarks;
CREATE POLICY "Allow users to read their own bookmarks" 
ON public.bookmarks FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Insert: Users can create ONLY their own bookmarks.
DROP POLICY IF EXISTS "Allow users to create their own bookmarks" ON public.bookmarks;
CREATE POLICY "Allow users to create their own bookmarks" 
ON public.bookmarks FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Delete: Users can delete ONLY their own bookmarks.
DROP POLICY IF EXISTS "Allow users to delete their own bookmarks" ON public.bookmarks;
CREATE POLICY "Allow users to delete their own bookmarks" 
ON public.bookmarks FOR DELETE 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);


-- ----------------------------------------------------
-- 5. CONTENT MODERATION AUDITING LOGS POLICIES
-- ----------------------------------------------------
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;

-- Select: Only admin and mentor roles can read moderation logs.
DROP POLICY IF EXISTS "Allow admin and mentor to read moderation logs" ON public.moderation_logs;
CREATE POLICY "Allow admin and mentor to read moderation logs" 
ON public.moderation_logs FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
);

-- Insert: Only admin and mentor roles can insert moderation logs.
DROP POLICY IF EXISTS "Allow admin and mentor to insert moderation logs" ON public.moderation_logs;
CREATE POLICY "Allow admin and mentor to insert moderation logs" 
ON public.moderation_logs FOR INSERT 
WITH CHECK (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
);

-- ====================================================================
-- 6. CREATOR PYTHON CODES TABLE
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.python_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    code TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'Beginner' CONSTRAINT chk_python_difficulty CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    tags TEXT[] NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft' CONSTRAINT chk_python_status CHECK (status IN ('draft', 'pending_review', 'published', 'rejected')),
    category TEXT NOT NULL DEFAULT 'General',
    likes INTEGER NOT NULL DEFAULT 0,
    comments_count INTEGER NOT NULL DEFAULT 0,
    execution_output TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    
    CONSTRAINT chk_python_title_length CHECK (char_length(title) >= 3 AND char_length(title) <= 200)
);

-- Safe incremental schema evolution
ALTER TABLE public.python_codes ADD COLUMN IF NOT EXISTS execution_output TEXT;
ALTER TABLE public.python_codes DROP CONSTRAINT IF EXISTS chk_python_status;
ALTER TABLE public.python_codes ADD CONSTRAINT chk_python_status CHECK (status IN ('draft', 'pending_review', 'published', 'rejected'));
ALTER TABLE public.python_codes DROP CONSTRAINT IF EXISTS chk_python_visibility;

-- Trigger for auto updated_at
DROP TRIGGER IF EXISTS trigger_update_python_codes_timestamp ON public.python_codes;
CREATE TRIGGER trigger_update_python_codes_timestamp
    BEFORE UPDATE ON public.python_codes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_python_codes_slug ON public.python_codes(slug);
CREATE INDEX IF NOT EXISTS idx_python_codes_author_id ON public.python_codes(author_id);
CREATE INDEX IF NOT EXISTS idx_python_codes_status ON public.python_codes(status);
CREATE INDEX IF NOT EXISTS idx_python_codes_created_at ON public.python_codes(created_at DESC);

-- Enable RLS
ALTER TABLE public.python_codes ENABLE ROW LEVEL SECURITY;

-- Select (Public/Read): Public users can read ONLY published python_codes.
DROP POLICY IF EXISTS "Allow public read of published public python_codes" ON public.python_codes;
CREATE POLICY "Allow public read of published public python_codes" 
ON public.python_codes FOR SELECT 
USING (status = 'published');

-- Select (Private/Draft/Own): Authors can read all of their own python_codes.
DROP POLICY IF EXISTS "Allow authors select access to own python_codes" ON public.python_codes;
CREATE POLICY "Allow authors select access to own python_codes" 
ON public.python_codes FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Select (Admins/Mentors): Admins and mentors can select any python_codes.
DROP POLICY IF EXISTS "Allow admin and mentor select access to all python_codes" ON public.python_codes;
CREATE POLICY "Allow admin and mentor select access to all python_codes" 
ON public.python_codes FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
);

-- Insert: Authenticated users can create python_codes with author matching themselves.
DROP POLICY IF EXISTS "Allow authenticated users to create python_codes" ON public.python_codes;
CREATE POLICY "Allow authenticated users to create python_codes" 
ON public.python_codes FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Update: Users can update ONLY their own python_codes.
DROP POLICY IF EXISTS "Allow authors to update their own python_codes" ON public.python_codes;
CREATE POLICY "Allow authors to update their own python_codes" 
ON public.python_codes FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id)
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Update (Admins/Mentors): Admins and mentors can update any python_codes (useful for moderation).
DROP POLICY IF EXISTS "Allow admin and mentor to update all python_codes" ON public.python_codes;
CREATE POLICY "Allow admin and mentor to update all python_codes" 
ON public.python_codes FOR UPDATE 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
)
WITH CHECK (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
);

-- Delete: Users can delete ONLY their own python_codes.
DROP POLICY IF EXISTS "Allow authors to delete their own python_codes" ON public.python_codes;
CREATE POLICY "Allow authors to delete their own python_codes" 
ON public.python_codes FOR DELETE 
USING (auth.uid() IS NOT NULL AND auth.uid() = author_id);

-- Delete (Admins/Mentors): Admins and mentors can delete any python_codes.
DROP POLICY IF EXISTS "Allow admin and mentor to delete all python_codes" ON public.python_codes;
CREATE POLICY "Allow admin and mentor to delete all python_codes" 
ON public.python_codes FOR DELETE 
USING (
  auth.uid() IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE public.profiles.id = auth.uid() 
    AND public.profiles.role IN ('admin', 'mentor')
  )
);

