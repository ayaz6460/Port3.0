import React, { useEffect, useState } from 'react';
import {
  supabase, isSupabaseConfigured,
  getAllSiteContent, BlogPostData,
  allTablesExist, getExistingTables,
  seedSiteContent, seedProjects, seedSkills,
  getTableRows, insertTableRow, updateTableRow, deleteTableRow,
  TABLE_CREATION_SQL
} from '../lib/supabase';
import { PROJECTS, SKILLS } from '../constants';
import { Project } from '../types';
import {
  LayoutDashboard, Settings, FolderGit2, BookOpen, Database,
  LogOut, Plus, Edit2, Trash2, Save, Lock, User, Check,
  AlertTriangle, RefreshCw, X, ArrowRight, Eye, ChevronRight, Copy, CheckCheck
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Connection settings fallback editor
  const [dbUrlInput, setDbUrlInput] = useState('');
  const [dbKeyInput, setDbKeyInput] = useState('');
  const [isConfiguringClient, setIsConfiguringClient] = useState(!isSupabaseConfigured());

  // Navigation
  const [activeTab, setActiveTab] = useState<'overview' | 'site_text' | 'projects' | 'blogs' | 'database'>('overview');

  // DB state: null=checking, false=not ready, 'sql_needed'=tables missing, true=ready
  const [dbInitialized, setDbInitialized] = useState<boolean | null | 'sql_needed'>(null);

  // Setup step: 'show_sql' | 'seeding' | 'done'
  const [setupStep, setSetupStep] = useState<'show_sql' | 'seeding' | 'done'>('show_sql');
  const [sqlCopied, setSqlCopied] = useState(false);
  const [missingTables, setMissingTables] = useState<string[]>([]);
  const [setupError, setSetupError] = useState('');

  // Site copy content state
  const [siteContent, setSiteContent] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  // Projects CRUD state
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState<{
    id?: number;
    title: string;
    description: string;
    tech: string;
    image: string;
    liveLink: string;
    githubLink: string;
    is_featured: boolean;
  }>({ title: '', description: '', tech: '', image: '', liveLink: '', githubLink: '', is_featured: false });

  // Blogs CRUD state
  const [blogsList, setBlogsList] = useState<BlogPostData[]>([]);
  const [editingBlog, setEditingBlog] = useState<BlogPostData | null>(null);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [blogForm, setBlogForm] = useState<{
    id?: number; title: string; slug: string; summary: string;
    content: string; image: string; published: boolean;
  }>({ title: '', slug: '', summary: '', content: '', image: '', published: true });

  // Database Explorer state
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [tableColumns, setTableColumns] = useState<string[]>([]);
  const [tableRows, setTableRows] = useState<any[]>([]);
  const [showAddRowModal, setShowAddRowModal] = useState(false);
  const [showCreateTableModal, setShowCreateTableModal] = useState(false);
  const [newRowForm, setNewRowForm] = useState<Record<string, string>>({});
  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [editingRowForm, setEditingRowForm] = useState<Record<string, string>>({});

  // Create table state — generates SQL for user to copy
  const [newTableName, setNewTableName] = useState('');
  const [newTableCols, setNewTableCols] = useState<{ name: string; type: string }[]>([{ name: 'title', type: 'TEXT' }]);
  const [generatedTableSql, setGeneratedTableSql] = useState('');
  const [showGeneratedSqlModal, setShowGeneratedSqlModal] = useState(false);
  const [generatedSqlCopied, setGeneratedSqlCopied] = useState(false);

  // ─── Auth Effects ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setIsLoading(false);
        if (session) checkDatabaseSetup();
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session) checkDatabaseSetup();
      });
      return () => subscription.unsubscribe();
    } else {
      setIsLoading(false);
    }
  }, []);

  // ─── Auth Handlers ───────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) { setLoginError('Supabase not configured.'); return; }
    setIsSubmitLoading(true);
    setLoginError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setLoginError(error.message);
      else setSession(data.session);
    } catch (err: any) {
      setLoginError(err.message || 'An error occurred.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) { await supabase.auth.signOut(); setSession(null); }
  };

  const handleConfigureClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUrlInput || !dbKeyInput) return;
    localStorage.setItem('local_supabase_url', dbUrlInput);
    localStorage.setItem('local_supabase_key', dbKeyInput);
    window.location.reload();
  };

  // ─── DB Setup ────────────────────────────────────────────────────────────────
  const checkDatabaseSetup = async () => {
    setDbInitialized(null);
    const existing = await getExistingTables();
    const required = ['port_site_content', 'port_projects', 'port_skills', 'port_blogs'];
    const missing = required.filter(t => !existing.includes(t));

    if (missing.length > 0) {
      setMissingTables(missing);
      setDbInitialized('sql_needed');
      setSetupStep('show_sql');
    } else {
      // Tables exist — check if seeded
      const { data } = await supabase!.from('port_site_content').select('key').limit(1);
      if (!data || data.length === 0) {
        // Tables exist but empty — go straight to seeding
        setDbInitialized('sql_needed');
        setSetupStep('seeding');
      } else {
        setDbInitialized(true);
        loadDashboardData();
      }
    }
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(TABLE_CREATION_SQL);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 3000);
  };

  const handleTablesCreated = async () => {
    // User says they've run the SQL — verify tables now exist
    setIsSubmitLoading(true);
    setSetupError('');
    const existing = await getExistingTables();
    const required = ['port_site_content', 'port_projects', 'port_skills', 'port_blogs'];
    const missing = required.filter(t => !existing.includes(t));
    if (missing.length > 0) {
      setSetupError(`Still missing: ${missing.join(', ')}. Please run the SQL and try again.`);
      setIsSubmitLoading(false);
      return;
    }
    setSetupStep('seeding');
    setIsSubmitLoading(false);
  };

  const handleSeedDatabase = async () => {
    setIsSubmitLoading(true);
    setSetupError('');
    try {
      const r1 = await seedSiteContent();
      if (!r1.success) throw new Error('Site content seeding failed: ' + r1.error);

      const r2 = await seedProjects();
      if (!r2.success) throw new Error('Projects seeding failed: ' + r2.error);

      const r3 = await seedSkills();
      if (!r3.success) throw new Error('Skills seeding failed: ' + r3.error);

      setDbInitialized(true);
      loadDashboardData();
    } catch (e: any) {
      setSetupError(e.message);
    } finally {
      setIsSubmitLoading(false);
    }
  };

  // ─── Dashboard Data ──────────────────────────────────────────────────────────
  const loadDashboardData = async () => {
    if (!supabase) return;
    try {
      const copy = await getAllSiteContent();
      setSiteContent(copy);

      const { data: projs } = await supabase.from('port_projects').select('*').order('id', { ascending: true });
      if (projs) {
        setProjectsList(projs.map(item => ({
          id: item.id, title: item.title, description: item.description,
          tech: item.tech || [], image: item.image,
          liveLink: item.live_link, githubLink: item.github_link
        })));
      }

      const { data: blogs } = await supabase.from('port_blogs').select('*').order('created_at', { ascending: false });
      if (blogs) setBlogsList(blogs);

      loadTablesList();
    } catch (e) { console.error(e); }
  };

  // ─── DB Explorer ─────────────────────────────────────────────────────────────
  const loadTablesList = async () => {
    const existing = await getExistingTables();
    setTables(existing);
    if (existing.length > 0 && !selectedTable) {
      handleSelectTable(existing[0]);
    }
  };

  const handleSelectTable = async (tableName: string) => {
    setSelectedTable(tableName);
    setTableColumns([]);
    setTableRows([]);
    setEditingRowIndex(null);

    const res = await getTableRows(tableName);
    if (res.success && res.data) {
      setTableRows(res.data);
      // Derive column names from the first row (or empty)
      if (res.data.length > 0) {
        setTableColumns(Object.keys(res.data[0]));
      } else {
        // Fallback: hardcoded schemas for known tables
        const knownCols: Record<string, string[]> = {
          port_site_content: ['key', 'value', 'group_name', 'created_at'],
          port_projects: ['id', 'title', 'description', 'tech', 'image', 'live_link', 'github_link', 'is_featured', 'created_at'],
          port_skills: ['id', 'category_title', 'skills', 'created_at'],
          port_blogs: ['id', 'title', 'slug', 'summary', 'content', 'image', 'published', 'created_at'],
        };
        setTableColumns(knownCols[tableName] || []);
      }
    }
  };

  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();
    const row: Record<string, any> = {};
    tableColumns.forEach(col => {
      if (col === 'id' || col === 'created_at') return;
      const val = newRowForm[col];
      if (val !== undefined && val !== '') {
        // Detect arrays (comma-separated for TEXT[] cols)
        if (col === 'tech' || col === 'skills') {
          row[col] = val.split(',').map(v => v.trim()).filter(Boolean);
        } else if (val === 'true' || val === 'false') {
          row[col] = val === 'true';
        } else {
          row[col] = val;
        }
      }
    });

    const res = await insertTableRow(selectedTable, row);
    if (res.success) {
      setShowAddRowModal(false);
      setNewRowForm({});
      handleSelectTable(selectedTable);
    } else {
      alert('Error inserting row: ' + res.error);
    }
  };

  const handleStartEditRow = (index: number) => {
    setEditingRowIndex(index);
    const row = tableRows[index];
    const form: Record<string, string> = {};
    Object.entries(row).forEach(([k, v]) => {
      form[k] = Array.isArray(v) ? v.join(', ') : v !== null ? String(v) : '';
    });
    setEditingRowForm(form);
  };

  const handleSaveRow = async (index: number) => {
    const row = tableRows[index];
    const updates: Record<string, any> = {};

    Object.entries(editingRowForm).forEach(([k, v]) => {
      if (k === 'id' || k === 'created_at') return;
      if (k === 'tech' || k === 'skills') {
        updates[k] = v.split(',').map(s => s.trim()).filter(Boolean);
      } else if (v === 'true' || v === 'false') {
        updates[k] = v === 'true';
      } else {
        updates[k] = v;
      }
    });

    if (!row.id) { alert('Cannot update row without an id column.'); return; }
    const res = await updateTableRow(selectedTable, row.id, updates);
    if (res.success) {
      setEditingRowIndex(null);
      handleSelectTable(selectedTable);
    } else {
      alert('Error updating row: ' + res.error);
    }
  };

  const handleDeleteRow = async (index: number) => {
    if (!confirm('Delete this row?')) return;
    const row = tableRows[index];
    if (!row.id) { alert('Cannot delete row without an id column.'); return; }
    const res = await deleteTableRow(selectedTable, row.id);
    if (res.success) handleSelectTable(selectedTable);
    else alert('Error deleting row: ' + res.error);
  };

  const handleGenerateCreateTableSql = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName) return;
    const rawName = newTableName.trim().toLowerCase();
    const safeName = rawName.startsWith('port_') ? rawName : `port_${rawName}`;
    const colsSql = newTableCols.map(c => `  ${c.name.trim().toLowerCase()} ${c.type}`).join(',\n');
    const sql = `CREATE TABLE IF NOT EXISTS ${safeName} (
  id SERIAL PRIMARY KEY,
${colsSql},
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE ${safeName} ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read on ${safeName}" ON ${safeName} FOR SELECT USING (true);
CREATE POLICY "Auth insert on ${safeName}" ON ${safeName} FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth update on ${safeName}" ON ${safeName} FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth delete on ${safeName}" ON ${safeName} FOR DELETE USING (auth.role() = 'authenticated');`;
    setGeneratedTableSql(sql);
    setShowCreateTableModal(false);
    setShowGeneratedSqlModal(true);
  };

  const handleCopyGeneratedSql = async () => {
    await navigator.clipboard.writeText(generatedTableSql);
    setGeneratedSqlCopied(true);
    setTimeout(() => setGeneratedSqlCopied(false), 3000);
  };

  const handleAfterTableCreated = async () => {
    setShowGeneratedSqlModal(false);
    setNewTableName('');
    setNewTableCols([{ name: 'title', type: 'TEXT' }]);
    await loadTablesList();
    // Select newly created table
    const rawName = newTableName.trim().toLowerCase();
    const safeName = rawName.startsWith('port_') ? rawName : `port_${rawName}`;
    handleSelectTable(safeName);
  };

  // ─── Site Content ─────────────────────────────────────────────────────────────
  const handleUpdateSiteCopy = async (key: string, value: string) => {
    if (!supabase) return;
    setSavingKey(key);
    try {
      const { error } = await supabase
        .from('port_site_content')
        .update({ value })
        .eq('key', key);
      if (error) throw error;
      setSiteContent(prev => ({ ...prev, [key]: value }));
    } catch (e: any) {
      alert('Error saving: ' + e.message);
    } finally {
      setSavingKey(null);
    }
  };

  // ─── Projects CRUD ────────────────────────────────────────────────────────────
  const handleOpenAddProject = () => {
    setEditingProject(null);
    setProjectForm({ title: '', description: '', tech: '', image: '', liveLink: '', githubLink: '', is_featured: false });
    setShowProjectModal(true);
  };

  const handleOpenEditProject = (proj: Project) => {
    setEditingProject(proj);
    const dbProj = projectsList.find(p => p.id === proj.id) as any;
    setProjectForm({
      id: proj.id, title: proj.title, description: proj.description,
      tech: proj.tech.join(', '), image: proj.image,
      liveLink: proj.liveLink || '', githubLink: proj.githubLink || '',
      is_featured: dbProj ? !!dbProj.is_featured : false
    });
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setIsSubmitLoading(true);
    const techArray = projectForm.tech.split(',').map(t => t.trim()).filter(Boolean);
    try {
      if (editingProject) {
        const { error } = await supabase.from('port_projects').update({
          title: projectForm.title, description: projectForm.description,
          tech: techArray, image: projectForm.image,
          live_link: projectForm.liveLink, github_link: projectForm.githubLink,
          is_featured: projectForm.is_featured
        }).eq('id', projectForm.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('port_projects').insert({
          title: projectForm.title, description: projectForm.description,
          tech: techArray, image: projectForm.image,
          live_link: projectForm.liveLink, github_link: projectForm.githubLink,
          is_featured: projectForm.is_featured
        });
        if (error) throw error;
      }
      setShowProjectModal(false);
      loadDashboardData();
    } catch (err: any) {
      alert('Error saving project: ' + err.message);
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    if (!supabase || !confirm('Delete this project?')) return;
    const { error } = await supabase.from('port_projects').delete().eq('id', id);
    if (error) alert('Error: ' + error.message);
    else loadDashboardData();
  };

  // ─── Blogs CRUD ───────────────────────────────────────────────────────────────
  const handleOpenAddBlog = () => {
    setEditingBlog(null);
    setBlogForm({ title: '', slug: '', summary: '', content: '', image: '', published: true });
    setShowBlogModal(true);
  };

  const handleOpenEditBlog = (blog: BlogPostData) => {
    setEditingBlog(blog);
    setBlogForm({
      id: blog.id, title: blog.title, slug: blog.slug,
      summary: blog.summary || '', content: blog.content,
      image: blog.image || '', published: blog.published
    });
    setShowBlogModal(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setIsSubmitLoading(true);
    try {
      if (editingBlog) {
        const { error } = await supabase.from('port_blogs').update({
          title: blogForm.title, slug: blogForm.slug, summary: blogForm.summary,
          content: blogForm.content, image: blogForm.image, published: blogForm.published
        }).eq('id', blogForm.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('port_blogs').insert({
          title: blogForm.title, slug: blogForm.slug, summary: blogForm.summary,
          content: blogForm.content, image: blogForm.image, published: blogForm.published
        });
        if (error) throw error;
      }
      setShowBlogModal(false);
      loadDashboardData();
    } catch (err: any) {
      alert('Error saving article: ' + err.message);
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleDeleteBlog = async (id: number) => {
    if (!supabase || !confirm('Delete this article?')) return;
    const { error } = await supabase.from('port_blogs').delete().eq('id', id);
    if (error) alert('Error: ' + error.message);
    else loadDashboardData();
  };

  const generateSlug = (title: string) => {
    const slug = title.toLowerCase().trim()
      .replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
    setBlogForm(prev => ({ ...prev, slug }));
  };

  // ─── Render: Loading ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center text-gray-400">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-semibold text-sm">Authenticating panel...</p>
      </div>
    );
  }

  // ─── Render: Login ────────────────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl text-left">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-white tracking-tighter">AYAZ<span className="text-red-500">.</span>DASH</h1>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mt-2">Admin Dashboard Panel</p>
          </div>

          {isConfiguringClient ? (
            <form onSubmit={handleConfigureClient} className="space-y-5">
              <div className="flex items-center space-x-2 text-yellow-500 bg-yellow-500/10 p-3.5 rounded-xl border border-yellow-500/10 text-xs font-semibold">
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span>Local Supabase Keys are not configured. Set them here to login.</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Supabase URL</label>
                <input type="url" value={dbUrlInput} onChange={e => setDbUrlInput(e.target.value)}
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Supabase Anon Key</label>
                <input type="text" value={dbKeyInput} onChange={e => setDbKeyInput(e.target.value)}
                  placeholder="eyJhbGciOi..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors" required />
              </div>
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors">
                Connect to Database
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              {loginError && (
                <div className="flex items-center space-x-2 text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/10 text-xs font-semibold">
                  <AlertTriangle size={16} /><span>{loginError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Email Address</label>
                <div className="relative">
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="admin@iamayaz.me"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors" required />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Password</label>
                <div className="relative">
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors" required />
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                </div>
              </div>
              <button type="submit" disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2">
                {isSubmitLoading ? <><RefreshCw className="animate-spin" size={16} /><span>Signing in...</span></> : <><span>Sign In</span><ArrowRight size={16} /></>}
              </button>
              <button type="button" onClick={() => setIsConfiguringClient(true)}
                className="w-full text-center text-xs text-gray-500 hover:text-white transition-colors pt-2 block underline">
                Change connection settings
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ─── Render: DB Setup ─────────────────────────────────────────────────────────
  if (dbInitialized === null) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center text-gray-400">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-semibold text-sm">Checking database tables...</p>
      </div>
    );
  }

  if (dbInitialized === 'sql_needed') {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 text-white">
        <div className="w-full max-w-2xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl p-10 shadow-2xl space-y-6">

          {/* Header */}
          <div className="flex items-center space-x-3 text-red-500">
            <Database size={32} />
            <h1 className="text-2xl font-black tracking-tight">
              {setupStep === 'show_sql' ? 'Create Database Tables' : 'Seed Default Data'}
            </h1>
          </div>

          {/* Step indicator */}
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest">
            <span className={`px-3 py-1 rounded-full ${setupStep === 'show_sql' ? 'bg-red-600 text-white' : 'bg-green-600/20 text-green-400 border border-green-600/20'}`}>
              {setupStep !== 'show_sql' ? <span className="flex items-center gap-1"><Check size={10} /> Done</span> : '1 · Create Tables'}
            </span>
            <div className="w-8 h-px bg-white/10" />
            <span className={`px-3 py-1 rounded-full ${setupStep === 'seeding' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-500'}`}>
              2 · Seed Data
            </span>
          </div>

          {/* STEP 1: Show SQL */}
          {setupStep === 'show_sql' && (
            <>
              <p className="text-gray-300 text-sm leading-relaxed">
                Your Supabase database is missing the following tables:{' '}
                {missingTables.map(t => (
                  <code key={t} className="bg-white/10 px-1.5 py-0.5 rounded text-red-400 font-mono text-xs mx-0.5">{t}</code>
                ))}
                . Since table creation requires DDL, you need to run the SQL below <strong>once</strong> in your Supabase SQL Editor.
              </p>

              <div className="relative">
                <pre className="bg-black/60 border border-white/10 rounded-2xl p-5 text-xs font-mono text-green-300 overflow-auto max-h-64 leading-relaxed whitespace-pre-wrap">
                  {TABLE_CREATION_SQL}
                </pre>
                <button
                  onClick={handleCopySql}
                  className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${sqlCopied ? 'bg-green-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  {sqlCopied ? <><CheckCheck size={12} /> Copied!</> : <><Copy size={12} /> Copy SQL</>}
                </button>
              </div>

              <ol className="text-sm text-gray-400 space-y-1 font-medium list-decimal list-inside">
                <li>Click <strong className="text-white">Copy SQL</strong> above</li>
                <li>Open your <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-red-400 underline">Supabase Dashboard</a> → SQL Editor</li>
                <li>Paste and click <strong className="text-white">Run</strong></li>
                <li>Come back here and click the button below</li>
              </ol>

              {setupError && (
                <div className="flex items-start gap-2 text-red-400 bg-red-500/10 border border-red-500/10 rounded-xl p-4 text-sm font-medium">
                  <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{setupError}</span>
                </div>
              )}

              <button onClick={handleTablesCreated} disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl text-sm transition-all flex items-center justify-center space-x-3">
                {isSubmitLoading
                  ? <><RefreshCw className="animate-spin" size={18} /><span>Verifying tables...</span></>
                  : <><Check size={18} /><span>I've run the SQL — Verify & Continue</span></>}
              </button>
            </>
          )}

          {/* STEP 2: Seed */}
          {setupStep === 'seeding' && (
            <>
              <p className="text-gray-300 text-sm leading-relaxed">
                All tables are ready! Now seed them with your default projects, skills, and site content from <code className="bg-white/10 px-1.5 py-0.5 rounded text-red-400 font-mono text-xs">constants.tsx</code>.
              </p>

              <div className="bg-black/40 border border-white/5 rounded-2xl p-5 space-y-2 text-sm font-mono text-gray-400">
                <p><span className="text-green-400">✓</span> port_site_content — {Object.keys({}).length} text keys</p>
                <p><span className="text-green-400">✓</span> port_projects — {PROJECTS.length} projects</p>
                <p><span className="text-green-400">✓</span> port_skills — {SKILLS.length} skill categories</p>
                <p><span className="text-gray-500">○</span> port_blogs — starts empty</p>
              </div>

              {setupError && (
                <div className="flex items-start gap-2 text-red-400 bg-red-500/10 border border-red-500/10 rounded-xl p-4 text-sm font-medium">
                  <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{setupError}</span>
                </div>
              )}

              <button onClick={handleSeedDatabase} disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl text-sm transition-all flex items-center justify-center space-x-3">
                {isSubmitLoading
                  ? <><RefreshCw className="animate-spin" size={18} /><span>Seeding database...</span></>
                  : <><Database size={18} /><span>Seed Default Data & Enter Dashboard</span></>}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ─── Render: Main Dashboard ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-950 flex text-white text-left font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-black/60 border-r border-white/5 flex flex-col p-6">
        <div className="mb-10 px-2">
          <h2 className="text-xl font-black tracking-tighter">AYAZ<span className="text-red-500">.</span>DASH</h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-1">Management Portal</p>
        </div>

        <nav className="space-y-1 flex-grow">
          {([
            { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
            { id: 'site_text', label: 'Site Content Copy', Icon: Settings },
            { id: 'projects', label: 'Projects CRUD', Icon: FolderGit2 },
            { id: 'blogs', label: 'Blogs Copywriter', Icon: BookOpen },
            { id: 'database', label: 'Tables Explorer', Icon: Database },
          ] as const).map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === id ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}>
              <Icon size={16} /><span>{label}</span>
            </button>
          ))}
        </nav>

        <button onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold text-gray-400 hover:text-red-500 hover:bg-red-500/5 transition-all mt-auto">
          <LogOut size={16} /><span>Sign Out</span>
        </button>
      </aside>

      {/* Main Panel */}
      <main className="flex-grow p-10 overflow-y-auto max-w-7xl">

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            <div>
              <h1 className="text-3xl font-black tracking-tight">Overview Dashboard</h1>
              <p className="text-sm text-gray-500 font-medium mt-1">Status, statistics, and quick operations summary.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: 'Projects', value: projectsList.length, sub: 'Loaded from Supabase' },
                { label: 'Blogs', value: blogsList.length, sub: 'Published & Drafts' },
                { label: 'Schema Tables', value: tables.length, sub: 'Prefixed with port_' },
              ].map(({ label, value, sub }) => (
                <div key={label} className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                  <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">{label}</span>
                  <span className="text-4xl font-black text-white">{value}</span>
                  <span className="text-xs text-gray-400 mt-4">{sub}</span>
                </div>
              ))}
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">Database</span>
                <span className="text-sm font-black text-green-500 flex items-center gap-1.5 mt-2"><Check size={16} /> Online</span>
                <span className="text-[10px] text-gray-400 mt-5 truncate">{supabase?.supabaseUrl}</span>
              </div>
            </div>
            <div className="bg-gradient-to-r from-red-950/20 to-gray-900 border border-white/5 rounded-[2rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="text-xl font-bold text-white">Direct API — No SQL Function Needed</h3>
                <p className="text-sm text-gray-400 leading-relaxed font-medium">
                  All data operations use Supabase's direct <code className="bg-white/10 text-white px-1.5 py-0.5 rounded font-mono text-xs">.from()</code> API.
                  No custom PostgreSQL functions required. Table creation shows copyable SQL for one-time setup.
                </p>
              </div>
              <button onClick={() => setActiveTab('site_text')}
                className="bg-white text-black hover:bg-red-600 hover:text-white font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2">
                Edit Site Content <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* SITE TEXT */}
        {activeTab === 'site_text' && (
          <div className="space-y-10">
            <div>
              <h1 className="text-3xl font-black tracking-tight">Site Content Copy</h1>
              <p className="text-sm text-gray-500 font-medium mt-1">100% of the website's text labels, headers, descriptions, and CTA links.</p>
            </div>
            <div className="space-y-8">
              {['hero', 'about', 'contact', 'socials', 'general'].map(group => {
                const groupKeys = Object.keys(siteContent).filter(k => {
                  if (group === 'general') return !k.startsWith('hero_') && !k.startsWith('about_') && !k.startsWith('contact_') && !k.startsWith('social_');
                  return k.startsWith(`${group}_`);
                });
                if (groupKeys.length === 0) return null;
                return (
                  <div key={group} className="bg-white/5 border border-white/5 rounded-[2rem] p-8 space-y-6">
                    <h2 className="text-lg font-black uppercase tracking-wider text-red-500 border-b border-white/5 pb-3">{group} Section</h2>
                    <div className="grid grid-cols-1 gap-6">
                      {groupKeys.map(key => {
                        const val = siteContent[key];
                        const isTextarea = val.length > 50;
                        return (
                          <div key={key} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                {key.replace(`${group}_`, '').replace(/_/g, ' ')}
                              </label>
                              <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded">{key}</span>
                            </div>
                            <div className="flex gap-3">
                              {isTextarea ? (
                                <textarea value={val} onChange={e => setSiteContent({ ...siteContent, [key]: e.target.value })}
                                  rows={3} className="flex-grow bg-black/40 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-red-600 transition-colors" />
                              ) : (
                                <input type="text" value={val} onChange={e => setSiteContent({ ...siteContent, [key]: e.target.value })}
                                  className="flex-grow bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-600 transition-colors" />
                              )}
                              <button onClick={() => handleUpdateSiteCopy(key, val)} disabled={savingKey === key}
                                className="bg-white text-black hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center min-w-[100px]">
                                {savingKey === key ? <RefreshCw className="animate-spin" size={14} /> : <><Save size={14} className="mr-1.5" /> Save</>}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Manage Projects</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Create, edit, and delete project items featured in the portfolio.</p>
              </div>
              <button onClick={handleOpenAddProject}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg shadow-red-600/10">
                <Plus size={16} /><span>Add Project</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projectsList.map(p => (
                <div key={p.id} className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between hover:border-white/10 transition-colors">
                  <div>
                    <div className="aspect-video rounded-2xl overflow-hidden bg-black/40 mb-4 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full">ID: {p.id}</div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{p.title}</h3>
                    <p className="text-sm text-gray-400 font-medium mb-4 line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {p.tech.map(t => <span key={t} className="text-[10px] font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded text-gray-300">{t}</span>)}
                    </div>
                  </div>
                  <div className="flex space-x-3 pt-4 border-t border-white/5">
                    <button onClick={() => handleOpenEditProject(p)}
                      className="flex-grow bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center space-x-1.5">
                      <Edit2 size={12} /><span>Edit</span>
                    </button>
                    <button onClick={() => handleDeleteProject(p.id)}
                      className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl px-4 py-3 text-xs font-bold transition-all flex items-center justify-center">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOGS */}
        {activeTab === 'blogs' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Manage Articles</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Write, publish, and delete blog articles.</p>
              </div>
              <button onClick={handleOpenAddBlog}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg shadow-red-600/10">
                <Plus size={16} /><span>Write Article</span>
              </button>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-[2rem] overflow-hidden">
              {blogsList.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="font-bold">No articles written yet</p>
                  <p className="text-xs text-gray-400 mt-1">Click Write Article to create your first post.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {blogsList.map(blog => (
                    <div key={blog.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center space-x-3">
                          <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full ${blog.published ? 'bg-green-500/15 text-green-400 border border-green-500/10' : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/10'}`}>
                            {blog.published ? 'Published' : 'Draft'}
                          </span>
                          <span className="text-xs text-gray-500 font-bold">{new Date(blog.created_at).toLocaleDateString()}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{blog.title}</h3>
                        <p className="text-xs text-gray-400 font-mono">Slug: {blog.slug}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button onClick={() => handleOpenEditBlog(blog)}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold transition-all flex items-center space-x-1.5">
                          <Edit2 size={12} /><span>Edit</span>
                        </button>
                        <button onClick={() => handleDeleteBlog(blog.id)}
                          className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl p-3 text-xs font-bold transition-all">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* DATABASE EXPLORER */}
        {activeTab === 'database' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Tables Explorer</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Browse rows and edit data. New tables generate copyable SQL for Supabase.</p>
              </div>
              <button onClick={() => setShowCreateTableModal(true)}
                className="bg-white text-black hover:bg-red-600 hover:text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 self-start">
                <Plus size={16} /><span>Create Table</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {tables.map(t => (
                <button key={t} onClick={() => handleSelectTable(t)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                    selectedTable === t ? 'bg-red-600/10 border-red-600 text-red-500' : 'bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                  }`}>{t}
                </button>
              ))}
            </div>

            {selectedTable && (
              <div className="bg-white/5 border border-white/5 rounded-[2rem] p-8 space-y-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <h3 className="text-lg font-black text-white">{selectedTable}</h3>
                  <button onClick={() => { setNewRowForm({}); setShowAddRowModal(true); }}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors">
                    <Plus size={14} /> Add Row
                  </button>
                </div>

                <div className="overflow-x-auto border border-white/5 rounded-2xl bg-black/40">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-widest">
                        {tableColumns.map(c => <th key={c} className="p-4 font-mono">{c}</th>)}
                        <th className="p-4 w-32 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {tableRows.length === 0 ? (
                        <tr><td colSpan={tableColumns.length + 1} className="p-8 text-center text-gray-500 font-bold">No rows in this table.</td></tr>
                      ) : (
                        tableRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            {tableColumns.map(col => {
                              const val = row[col];
                              const isEditing = editingRowIndex === idx;
                              return (
                                <td key={col} className="p-4 font-mono text-xs max-w-xs truncate">
                                  {isEditing ? (
                                    <input type="text" value={editingRowForm[col] || ''}
                                      onChange={e => setEditingRowForm({ ...editingRowForm, [col]: e.target.value })}
                                      className="w-full bg-black border border-white/20 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-red-600 text-xs" />
                                  ) : (
                                    Array.isArray(val) ? val.join(', ') : val !== null ? String(val) : <span className="text-gray-600 italic">null</span>
                                  )}
                                </td>
                              );
                            })}
                            <td className="p-4 text-right whitespace-nowrap">
                              {editingRowIndex === idx ? (
                                <div className="flex justify-end space-x-1.5">
                                  <button onClick={() => handleSaveRow(idx)} className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors"><Check size={14} /></button>
                                  <button onClick={() => setEditingRowIndex(null)} className="bg-white/10 text-white p-2 rounded-lg hover:bg-white/20 transition-colors"><X size={14} /></button>
                                </div>
                              ) : (
                                <div className="flex justify-end space-x-1.5">
                                  <button onClick={() => handleStartEditRow(idx)} className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors"><Edit2 size={14} /></button>
                                  <button onClick={() => handleDeleteRow(idx)} className="text-red-400 hover:text-red-500 p-2 rounded-lg transition-colors"><Trash2 size={14} /></button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Project Modal ─────────────────────────────────────────────────────── */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">{editingProject ? 'Modify Project' : 'New Project Card'}</h3>
              <button onClick={() => setShowProjectModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveProject} className="space-y-5">
              {[
                { label: 'Project Title', key: 'title', placeholder: 'AI Absent Notifier' },
                { label: 'Image URL', key: 'image', placeholder: 'https://images.unsplash.com/...' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{label}</label>
                  <input type="text" value={(projectForm as any)[key]}
                    onChange={e => setProjectForm({ ...projectForm, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" required />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })}
                  rows={3} className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-white text-sm focus:outline-none focus:border-red-600" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tech Stack (comma-separated)</label>
                <input type="text" value={projectForm.tech} onChange={e => setProjectForm({ ...projectForm, tech: e.target.value })}
                  placeholder="React, Supabase, TypeScript"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Live URL</label>
                  <input type="text" value={projectForm.liveLink} onChange={e => setProjectForm({ ...projectForm, liveLink: e.target.value })}
                    placeholder="https://..." className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">GitHub URL</label>
                  <input type="text" value={projectForm.githubLink} onChange={e => setProjectForm({ ...projectForm, githubLink: e.target.value })}
                    placeholder="https://github.com/..." className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="is_featured" checked={projectForm.is_featured}
                  onChange={e => setProjectForm({ ...projectForm, is_featured: e.target.checked })}
                  className="rounded bg-black border-white/10 text-red-600 h-4 w-4" />
                <label htmlFor="is_featured" className="text-sm text-gray-300 font-bold cursor-pointer">Feature on Home Page</label>
              </div>
              <button type="submit" disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2">
                {isSubmitLoading ? <RefreshCw className="animate-spin" size={16} /> : <><Save size={16} /><span>Save Project Card</span></>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Blog Modal ────────────────────────────────────────────────────────── */}
      {showBlogModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-4xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">{editingBlog ? 'Edit Article' : 'Compose Article'}</h3>
              <button onClick={() => setShowBlogModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveBlog} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Article Title</label>
                  <input type="text" value={blogForm.title}
                    onChange={e => { setBlogForm({ ...blogForm, title: e.target.value }); if (!editingBlog) generateSlug(e.target.value); }}
                    placeholder="Refactoring full-stack platforms"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">URL Slug</label>
                  <input type="text" value={blogForm.slug} onChange={e => setBlogForm({ ...blogForm, slug: e.target.value })}
                    placeholder="refactoring-fullstack-platforms"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 font-mono" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Cover Image URL</label>
                <input type="text" value={blogForm.image} onChange={e => setBlogForm({ ...blogForm, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Brief Summary</label>
                <input type="text" value={blogForm.summary} onChange={e => setBlogForm({ ...blogForm, summary: e.target.value })}
                  placeholder="A quick summary of the article..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Markdown Content</label>
                <textarea value={blogForm.content} onChange={e => setBlogForm({ ...blogForm, content: e.target.value })}
                  placeholder="Write your article in markdown..."
                  rows={10} className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-white text-sm font-mono focus:outline-none focus:border-red-600" required />
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="published" checked={blogForm.published}
                  onChange={e => setBlogForm({ ...blogForm, published: e.target.checked })}
                  className="rounded bg-black border-white/10 text-red-600 h-4 w-4" />
                <label htmlFor="published" className="text-sm text-gray-300 font-bold cursor-pointer">Publish Immediately</label>
              </div>
              <button type="submit" disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2">
                {isSubmitLoading ? <RefreshCw className="animate-spin" size={16} /> : <><Save size={16} /><span>Save Article</span></>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Row Modal ─────────────────────────────────────────────────────── */}
      {showAddRowModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-lg bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">Add Row to {selectedTable}</h3>
              <button onClick={() => setShowAddRowModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddRow} className="space-y-4">
              {tableColumns.filter(c => c !== 'id' && c !== 'created_at').map(col => (
                <div key={col}>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                    {col} {(col === 'tech' || col === 'skills') && <span className="text-[10px] text-gray-500 font-mono normal-case">(comma-separated)</span>}
                  </label>
                  <input type="text" value={newRowForm[col] || ''}
                    onChange={e => setNewRowForm({ ...newRowForm, [col]: e.target.value })}
                    placeholder={col === 'tech' || col === 'skills' ? 'React, Node.js, TypeScript' : col === 'published' ? 'true / false' : ''}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none" />
                </div>
              ))}
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors mt-6">
                Insert Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Create Table Modal (generates SQL) ───────────────────────────────── */}
      {showCreateTableModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">Create Custom Table</h3>
              <button onClick={() => setShowCreateTableModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleGenerateCreateTableSql} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Table Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500 font-mono text-sm">port_</span>
                  <input type="text" value={newTableName} onChange={e => setNewTableName(e.target.value)}
                    placeholder="custom_entries"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-14 pr-4 py-3 text-white text-sm focus:outline-none font-mono" required />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-400 uppercase">Columns</label>
                  <button type="button" onClick={() => setNewTableCols([...newTableCols, { name: '', type: 'TEXT' }])}
                    className="text-xs text-red-500 font-bold hover:underline">+ Add Column</button>
                </div>
                <div className="bg-black/30 border border-white/5 p-4 rounded-2xl text-xs font-mono text-gray-500">id SERIAL PRIMARY KEY (automatic)</div>
                {newTableCols.map((col, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input type="text" value={col.name}
                      onChange={e => { const copy = [...newTableCols]; copy[idx].name = e.target.value; setNewTableCols(copy); }}
                      placeholder="column_name"
                      className="flex-grow bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none font-mono" required />
                    <select value={col.type} onChange={e => { const copy = [...newTableCols]; copy[idx].type = e.target.value; setNewTableCols(copy); }}
                      className="bg-black border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none font-mono">
                      <option value="TEXT">TEXT</option>
                      <option value="INTEGER">INTEGER</option>
                      <option value="BOOLEAN">BOOLEAN</option>
                      <option value="TEXT[]">TEXT[] (array)</option>
                      <option value="TIMESTAMP WITH TIME ZONE">TIMESTAMP</option>
                    </select>
                    <button type="button" onClick={() => setNewTableCols(newTableCols.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:bg-red-500/10 p-2.5 rounded-xl"><X size={16} /></button>
                  </div>
                ))}
                <div className="bg-black/30 border border-white/5 p-4 rounded-2xl text-xs font-mono text-gray-500">created_at TIMESTAMP (automatic)</div>
              </div>
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors mt-4">
                Generate Table SQL
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Generated Table SQL Modal ─────────────────────────────────────────── */}
      {showGeneratedSqlModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-2xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">Run This SQL in Supabase</h3>
              <button onClick={() => setShowGeneratedSqlModal(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>
            <p className="text-sm text-gray-400">
              Table creation requires DDL privileges. Copy and run this SQL in your{' '}
              <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-red-400 underline">Supabase SQL Editor</a>.
            </p>
            <div className="relative">
              <pre className="bg-black/60 border border-white/10 rounded-2xl p-5 text-xs font-mono text-green-300 overflow-auto max-h-64 whitespace-pre-wrap">
                {generatedTableSql}
              </pre>
              <button onClick={handleCopyGeneratedSql}
                className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${generatedSqlCopied ? 'bg-green-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                {generatedSqlCopied ? <><CheckCheck size={12} /> Copied!</> : <><Copy size={12} /> Copy SQL</>}
              </button>
            </div>
            <button onClick={handleAfterTableCreated}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
              <Check size={16} /> I've run the SQL — Refresh Tables
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
