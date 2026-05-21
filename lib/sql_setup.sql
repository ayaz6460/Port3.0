-- SQL Setup Script for Mohammed Ayaz Portfolio
-- Run this in your Supabase SQL Editor to initialize all tables and function.

-- 1. Create SQL Runner Function
CREATE OR REPLACE FUNCTION port_execute_sql(sql_query text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  ret jsonb;
BEGIN
  IF auth.role() <> 'authenticated' then
    RAISE EXCEPTION 'Not authorized';
  END IF;
  
  IF upper(trim(sql_query)) LIKE 'SELECT%' OR upper(trim(sql_query)) LIKE 'WITH%' THEN
    EXECUTE 'select jsonb_agg(t) from (' || sql_query || ') t' INTO ret;
    RETURN COALESCE(ret, '[]'::jsonb);
  ELSE
    EXECUTE sql_query;
    RETURN jsonb_build_object('success', true);
  END IF;
EXCEPTION WHEN OTHERS THEN
  RETURN jsonb_build_object('error', SQLERRM);
END;
$$;

-- 2. Create Site Content Table
CREATE TABLE IF NOT EXISTS port_site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  group_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for security
ALTER TABLE port_site_content ENABLE ROW LEVEL SECURITY;

-- Allow public read, authenticated write
CREATE POLICY "Allow public read on site content" ON port_site_content FOR SELECT USING (true);
CREATE POLICY "Allow auth insert/update/delete on site content" ON port_site_content FOR ALL USING (auth.role() = 'authenticated');

-- 3. Create Projects Table
CREATE TABLE IF NOT EXISTS port_projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tech TEXT[] NOT NULL,
  image TEXT NOT NULL,
  live_link TEXT,
  github_link TEXT,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE port_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on projects" ON port_projects FOR SELECT USING (true);
CREATE POLICY "Allow auth all on projects" ON port_projects FOR ALL USING (auth.role() = 'authenticated');

-- 4. Create Skills Table
CREATE TABLE IF NOT EXISTS port_skills (
  id SERIAL PRIMARY KEY,
  category_title TEXT NOT NULL,
  skills TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE port_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on skills" ON port_skills FOR SELECT USING (true);
CREATE POLICY "Allow auth all on skills" ON port_skills FOR ALL USING (auth.role() = 'authenticated');

-- 5. Create Blogs Table
CREATE TABLE IF NOT EXISTS port_blogs (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT,
  content TEXT NOT NULL,
  image TEXT,
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE port_blogs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on blogs" ON port_blogs FOR SELECT USING (true);
CREATE POLICY "Allow auth all on blogs" ON port_blogs FOR ALL USING (auth.role() = 'authenticated');
