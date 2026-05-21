import { createClient } from '@supabase/supabase-js';
import { PROJECTS, SKILLS, SOCIAL_LINKS } from '../constants';
import { Project, SkillCategory } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create client only if configuration is provided
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Checks if Supabase client is configured and active
 */
export const isSupabaseConfigured = (): boolean => {
  return !!supabase;
};

// Interface for Blog Posts
export interface BlogPostData {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  published: boolean;
  created_at: string;
}

// Default Site Text Copy mapping
export const DEFAULT_SITE_CONTENT: Record<string, string> = {
  // Hero section
  'hero_badge': 'Full-Stack & Mobile App Developer',
  'hero_title_first': 'MOHAMMED',
  'hero_title_last': 'AYAZ',
  'hero_founder_text': 'Founder — Engimos',
  'hero_founder_url': 'https://enigmos.vercel.app',
  'hero_cofounder_text': 'Co-Founder — Xovaxy',
  'hero_cofounder_url': 'https://xovaxy.in',
  'hero_description': 'Building modern web apps with clean UI, smart automation, and real-world functionality.',
  'hero_cta_text': 'Work with me',
  
  // About section
  'about_badge': 'About Me',
  'about_heading': 'Passionate about building real-world digital solutions.',
  'about_p1': 'I am a dedicated full-stack developer and Computer Science student who thrives on the intersection of clean design and powerful automation.',
  'about_quote': 'I am the Founder of Engimos and Co-Founder of Xovaxy, where I work on building modern digital solutions and innovative platforms.',
  'about_p2': 'From building complex payment integrations to crafting AI-powered voice agents, my focus is always on creating functional, practical applications that solve actual problems.',
  'about_p3': 'I specialize in the MERN stack and modern cloud utilities like Supabase, with a keen eye for smooth animations and premium user experiences.',
  'about_metric_title': 'CS',
  'about_metric_subtitle': 'Student & Dev',
  'about_metric1_val': '10+',
  'about_metric1_lbl': 'Projects Completed',
  'about_metric2_val': '24/7',
  'about_metric2_lbl': 'Coding Mindset',

  // Contact section
  'contact_badge': 'Get In Touch',
  'contact_heading': 'Ready to bring your ideas to life?',
  'contact_description': "Whether you have a specific project in mind or just want to say hello, feel free to drop a message. I'm always open to new opportunities and collaborations.",
  'contact_email_label': 'Email Me',
  'contact_email': 'contact@iamayaz.me',
  'contact_email_href': 'mailto:ayaz16318@gmail.com',
  
  // Social Links
  'social_github': SOCIAL_LINKS.github,
  'social_linkedin': SOCIAL_LINKS.linkedin,
  'social_instagram': SOCIAL_LINKS.instagram,
  
  // General
  'footer_copy': '© 2026 MOHAMMED AYAZ. All rights reserved.'
};

/**
 * Fetch a specific site content value by key
 */
export async function getSiteContent(key: string): Promise<string> {
  if (!supabase) return DEFAULT_SITE_CONTENT[key] || '';
  try {
    const { data, error } = await supabase
      .from('port_site_content')
      .select('value')
      .eq('key', key)
      .single();

    if (error || !data) {
      return DEFAULT_SITE_CONTENT[key] || '';
    }
    return data.value;
  } catch (e) {
    return DEFAULT_SITE_CONTENT[key] || '';
  }
}

/**
 * Fetch all site content keys and values
 */
export async function getAllSiteContent(): Promise<Record<string, string>> {
  const content = { ...DEFAULT_SITE_CONTENT };
  if (!supabase) return content;
  try {
    const { data, error } = await supabase
      .from('port_site_content')
      .select('key, value');

    if (error || !data) return content;

    data.forEach((row) => {
      content[row.key] = row.value;
    });
    return content;
  } catch (e) {
    return content;
  }
}

/**
 * Fetch all projects (or only featured/non-featured)
 */
export async function getProjects(featuredOnly = false): Promise<Project[]> {
  if (!supabase) {
    return featuredOnly 
      ? PROJECTS.filter(p => [1, 2, 3, 4, 10, 11, 12, 13].includes(p.id)) 
      : [...PROJECTS];
  }
  try {
    let query = supabase.from('port_projects').select('*').order('id', { ascending: true });
    if (featuredOnly) {
      query = query.eq('is_featured', true);
    }
    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      return featuredOnly 
        ? PROJECTS.filter(p => [1, 2, 3, 4, 10, 11, 12, 13].includes(p.id)) 
        : [...PROJECTS];
    }
    return data.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      tech: Array.isArray(item.tech) ? item.tech : (item.tech || '').split(',').map((t: string) => t.trim()),
      image: item.image,
      liveLink: item.live_link,
      githubLink: item.github_link
    }));
  } catch (e) {
    return featuredOnly 
      ? PROJECTS.filter(p => [1, 2, 3, 4, 10, 11, 12, 13].includes(p.id)) 
      : [...PROJECTS];
  }
}

/**
 * Fetch all skill categories
 */
export async function getSkills(): Promise<SkillCategory[]> {
  if (!supabase) return [...SKILLS];
  try {
    const { data, error } = await supabase
      .from('port_skills')
      .select('*')
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) return [...SKILLS];

    return data.map(item => ({
      title: item.category_title,
      skills: Array.isArray(item.skills) ? item.skills : (item.skills || '').split(',').map((s: string) => s.trim())
    }));
  } catch (e) {
    return [...SKILLS];
  }
}

/**
 * Fetch all published blog posts
 */
export async function getBlogs(): Promise<BlogPostData[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('port_blogs')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data;
  } catch (e) {
    return [];
  }
}

/**
 * Fetch a single blog post by slug
 */
export async function getBlogPostBySlug(slug: string): Promise<BlogPostData | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('port_blogs')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .single();

    if (error || !data) return null;
    return data;
  } catch (e) {
    return null;
  }
}

// ============================================
// Direct API Helpers (no SQL function needed)
// ============================================

/** Known port_* tables used by the portfolio */
const KNOWN_TABLES = ['port_site_content', 'port_projects', 'port_skills', 'port_blogs'];

/**
 * Check which port_* tables exist by attempting a lightweight select on each.
 * Returns an array of existing table names.
 */
export async function getExistingTables(): Promise<string[]> {
  if (!supabase) return [];
  const existing: string[] = [];
  for (const table of KNOWN_TABLES) {
    const { error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (!error) {
      existing.push(table);
    }
  }
  return existing;
}

/**
 * Check if all required tables exist
 */
export async function allTablesExist(): Promise<boolean> {
  const existing = await getExistingTables();
  return KNOWN_TABLES.every(t => existing.includes(t));
}

/**
 * Seed site content using direct API upsert
 */
export async function seedSiteContent(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const rows = Object.entries(DEFAULT_SITE_CONTENT).map(([key, value]) => {
      let group_name = 'general';
      if (key.startsWith('hero_')) group_name = 'hero';
      else if (key.startsWith('about_')) group_name = 'about';
      else if (key.startsWith('contact_')) group_name = 'contact';
      else if (key.startsWith('social_')) group_name = 'socials';
      return { key, value, group_name };
    });

    const { error } = await supabase
      .from('port_site_content')
      .upsert(rows, { onConflict: 'key' });

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Seed projects from constants using direct API insert
 */
export async function seedProjects(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const featuredIds = [1, 2, 3, 4, 10, 11, 12, 13];
    const rows = PROJECTS.map(p => ({
      title: p.title,
      description: p.description,
      tech: p.tech,
      image: p.image,
      live_link: p.liveLink || '',
      github_link: p.githubLink || '',
      is_featured: featuredIds.includes(p.id)
    }));

    const { error } = await supabase.from('port_projects').insert(rows);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Seed skills from constants using direct API insert
 */
export async function seedSkills(): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const rows = SKILLS.map(cat => ({
      category_title: cat.title,
      skills: cat.skills
    }));

    const { error } = await supabase.from('port_skills').insert(rows);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Get all rows from a specific table (for the DB explorer)
 */
export async function getTableRows(tableName: string, limit = 100): Promise<{ success: boolean; data?: any[]; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const { data, error } = await supabase.from(tableName).select('*').limit(limit);
    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [] };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Insert a row into any table (for DB explorer)
 */
export async function insertTableRow(tableName: string, row: Record<string, any>): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const { error } = await supabase.from(tableName).insert(row);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Update a row in any table by id (for DB explorer)
 */
export async function updateTableRow(tableName: string, id: number | string, updates: Record<string, any>): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const { error } = await supabase.from(tableName).update(updates).eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * Delete a row from any table by id (for DB explorer)
 */
export async function deleteTableRow(tableName: string, id: number | string): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };
  try {
    const { error } = await supabase.from(tableName).delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/**
 * The SQL that must be run ONCE in the Supabase SQL Editor to create all tables.
 * This is displayed to the user in the admin dashboard.
 */
export const TABLE_CREATION_SQL = `-- Run this ONCE in your Supabase SQL Editor
-- It creates all portfolio tables with proper RLS policies.

-- 1. Site Content Table
CREATE TABLE IF NOT EXISTS port_site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  group_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE port_site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read on site content" ON port_site_content FOR SELECT USING (true);
CREATE POLICY "Allow auth insert on site content" ON port_site_content FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow auth update on site content" ON port_site_content FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth delete on site content" ON port_site_content FOR DELETE USING (auth.role() = 'authenticated');

-- 2. Projects Table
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
CREATE POLICY "Allow auth insert on projects" ON port_projects FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow auth update on projects" ON port_projects FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth delete on projects" ON port_projects FOR DELETE USING (auth.role() = 'authenticated');

-- 3. Skills Table
CREATE TABLE IF NOT EXISTS port_skills (
  id SERIAL PRIMARY KEY,
  category_title TEXT NOT NULL,
  skills TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE port_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read on skills" ON port_skills FOR SELECT USING (true);
CREATE POLICY "Allow auth insert on skills" ON port_skills FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow auth update on skills" ON port_skills FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth delete on skills" ON port_skills FOR DELETE USING (auth.role() = 'authenticated');

-- 4. Blogs Table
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
CREATE POLICY "Allow auth insert on blogs" ON port_blogs FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow auth update on blogs" ON port_blogs FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth delete on blogs" ON port_blogs FOR DELETE USING (auth.role() = 'authenticated');
`;
