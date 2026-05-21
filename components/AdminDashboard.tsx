import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, runCustomSql, getAllSiteContent, BlogPostData } from '../lib/supabase';
import { PROJECTS, SKILLS } from '../constants';
import { Project } from '../types';
import { 
  LayoutDashboard, Settings, FolderGit2, BookOpen, Database, 
  LogOut, Plus, Edit2, Trash2, Save, Lock, User, Check, 
  AlertTriangle, RefreshCw, X, ArrowRight, Eye, ChevronRight
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  // Connection settings fallback editor (if env variables not configured)
  const [dbUrlInput, setDbUrlInput] = useState('');
  const [dbKeyInput, setDbKeyInput] = useState('');
  const [isConfiguringClient, setIsConfiguringClient] = useState(!isSupabaseConfigured());

  // Navigation
  const [activeTab, setActiveTab] = useState<'overview' | 'site_text' | 'projects' | 'blogs' | 'database'>('overview');

  // Database initialization state
  const [dbInitialized, setDbInitialized] = useState<boolean | null>(null);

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
  }>({
    title: '',
    description: '',
    tech: '',
    image: '',
    liveLink: '',
    githubLink: '',
    is_featured: false
  });

  // Blogs CRUD state
  const [blogsList, setBlogsList] = useState<BlogPostData[]>([]);
  const [editingBlog, setEditingBlog] = useState<BlogPostData | null>(null);
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [blogForm, setBlogForm] = useState<{
    id?: number;
    title: string;
    slug: string;
    summary: string;
    content: string;
    image: string;
    published: boolean;
  }>({
    title: '',
    slug: '',
    summary: '',
    content: '',
    image: '',
    published: true
  });

  // Database Explorer state
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [tableColumns, setTableColumns] = useState<{ column_name: string; data_type: string }[]>([]);
  const [tableRows, setTableRows] = useState<any[]>([]);
  const [showAddRowModal, setShowAddRowModal] = useState(false);
  const [showCreateTableModal, setShowCreateTableModal] = useState(false);
  const [newRowForm, setNewRowForm] = useState<Record<string, string>>({});
  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [editingRowForm, setEditingRowForm] = useState<Record<string, string>>({});

  // Dynamic table creation state
  const [newTableName, setNewTableName] = useState('');
  const [newTableCols, setNewTableCols] = useState<{ name: string; type: string }[]>([
    { name: 'title', type: 'TEXT' }
  ]);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setIsLoading(false);
        if (session) {
          checkDatabaseSetup();
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session) {
          checkDatabaseSetup();
        }
      });

      return () => subscription.unsubscribe();
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setLoginError('Supabase has not been configured. Please edit .env.local or enter connection keys.');
      return;
    }

    setIsSubmitLoading(true);
    setLoginError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setLoginError(error.message);
      } else {
        setSession(data.session);
      }
    } catch (err: any) {
      setLoginError(err.message || 'An error occurred.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setSession(null);
    }
  };

  // Configure Client dynamically
  const handleConfigureClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUrlInput || !dbKeyInput) return;
    localStorage.setItem('local_supabase_url', dbUrlInput);
    localStorage.setItem('local_supabase_key', dbKeyInput);
    window.location.reload();
  };

  // Check if database tables exist
  const checkDatabaseSetup = async () => {
    if (!supabase) return;
    try {
      const checkSql = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'port_site_content';";
      const result = await runCustomSql(checkSql);
      if (result.success && result.data && result.data.length > 0) {
        setDbInitialized(true);
        loadDashboardData();
      } else {
        setDbInitialized(false);
      }
    } catch (e) {
      setDbInitialized(false);
    }
  };

  // Initialize and Seed Tables
  const initializeDatabase = async () => {
    setIsSubmitLoading(true);
    try {
      // 1. Create site content table
      await runCustomSql(`
        CREATE TABLE IF NOT EXISTS port_site_content (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          group_name TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
        );
      `);

      // 2. Create projects table
      await runCustomSql(`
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
      `);

      // 3. Create skills table
      await runCustomSql(`
        CREATE TABLE IF NOT EXISTS port_skills (
          id SERIAL PRIMARY KEY,
          category_title TEXT NOT NULL,
          skills TEXT[] NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
        );
      `);

      // 4. Create blogs table
      await runCustomSql(`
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
      `);

      // 5. Seed site content
      const siteCopy = await getAllSiteContent();
      for (const [key, value] of Object.entries(siteCopy)) {
        let grp = 'general';
        if (key.startsWith('hero_')) grp = 'hero';
        else if (key.startsWith('about_')) grp = 'about';
        else if (key.startsWith('contact_')) grp = 'contact';
        else if (key.startsWith('social_')) grp = 'socials';

        const safeVal = value.replace(/'/g, "''");
        await runCustomSql(`
          INSERT INTO port_site_content (key, value, group_name) 
          VALUES ('${key}', '${safeVal}', '${grp}')
          ON CONFLICT (key) DO UPDATE SET value = '${safeVal}';
        `);
      }

      // 6. Seed default projects
      for (const p of PROJECTS) {
        const safeTitle = p.title.replace(/'/g, "''");
        const safeDesc = p.description.replace(/'/g, "''");
        const techStr = p.tech.map(t => `"${t.replace(/'/g, "''")}"`).join(',');
        const safeLive = (p.liveLink || '').replace(/'/g, "''");
        const safeGithub = (p.githubLink || '').replace(/'/g, "''");
        const isFeatured = [1, 2, 3, 4, 10, 11, 12, 13].includes(p.id);

        await runCustomSql(`
          INSERT INTO port_projects (title, description, tech, image, live_link, github_link, is_featured) 
          VALUES ('${safeTitle}', '${safeDesc}', '{"${p.tech.join('","')}"}', '${p.image}', '${safeLive}', '${safeGithub}', ${isFeatured});
        `);
      }

      // 7. Seed skills
      for (const cat of SKILLS) {
        const safeCat = cat.title.replace(/'/g, "''");
        await runCustomSql(`
          INSERT INTO port_skills (category_title, skills)
          VALUES ('${safeCat}', '{"${cat.skills.join('","')}"}');
        `);
      }

      setDbInitialized(true);
      loadDashboardData();
    } catch (e: any) {
      alert('Error initializing database: ' + e.message);
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const loadDashboardData = async () => {
    if (!supabase) return;
    try {
      // Load site copy
      const copy = await getAllSiteContent();
      setSiteContent(copy);

      // Load projects
      const { data: projs } = await supabase.from('port_projects').select('*').order('id', { ascending: true });
      if (projs) {
        setProjectsList(projs.map(item => ({
          id: item.id,
          title: item.title,
          description: item.description,
          tech: item.tech || [],
          image: item.image,
          liveLink: item.live_link,
          githubLink: item.github_link
        })));
      }

      // Load blogs
      const { data: blogs } = await supabase.from('port_blogs').select('*').order('created_at', { ascending: false });
      if (blogs) setBlogsList(blogs);

      // Load tables explorer
      loadTablesList();
    } catch (e) {
      console.error(e);
    }
  };

  // Database Explorer Utilities
  const loadTablesList = async () => {
    const listRes = await runCustomSql(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name LIKE 'port_%'
      ORDER BY table_name ASC;
    `);
    if (listRes.success && listRes.data) {
      const names = listRes.data.map((r: any) => r.table_name);
      setTables(names);
      if (names.length > 0 && !selectedTable) {
        handleSelectTable(names[0]);
      }
    }
  };

  const handleSelectTable = async (tableName: string) => {
    setSelectedTable(tableName);
    setTableColumns([]);
    setTableRows([]);
    setEditingRowIndex(null);

    // Get Columns
    const colRes = await runCustomSql(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = '${tableName}'
      ORDER BY ordinal_position ASC;
    `);

    // Get Rows
    const rowRes = await runCustomSql(`SELECT * FROM ${tableName} LIMIT 100;`);

    if (colRes.success && colRes.data) setTableColumns(colRes.data);
    if (rowRes.success && rowRes.data) setTableRows(rowRes.data);
  };

  // Add Dynamic Row
  const handleAddRow = async (e: React.FormEvent) => {
    e.preventDefault();
    const cols: string[] = [];
    const vals: string[] = [];

    tableColumns.forEach(c => {
      if (c.column_name === 'id') return; // skip auto increment
      const val = newRowForm[c.column_name];
      if (val !== undefined && val !== '') {
        cols.push(c.column_name);
        if (c.data_type.includes('[]')) {
          // Format postgres array
          const arrItems = val.split(',').map(v => `"${v.trim().replace(/'/g, "''")}"`).join(',');
          vals.push(`'{${arrItems}}'`);
        } else if (c.data_type === 'boolean') {
          vals.push(val === 'true' ? 'true' : 'false');
        } else if (c.data_type === 'integer' || c.data_type === 'numeric') {
          vals.push(val);
        } else {
          vals.push(`'${val.replace(/'/g, "''")}'`);
        }
      }
    });

    if (cols.length === 0) return;

    const sql = `INSERT INTO ${selectedTable} (${cols.join(', ')}) VALUES (${vals.join(', ')});`;
    const res = await runCustomSql(sql);

    if (res.success) {
      setShowAddRowModal(false);
      setNewRowForm({});
      handleSelectTable(selectedTable);
    } else {
      alert('Error inserting row: ' + res.error);
    }
  };

  // Edit Dynamic Row
  const handleStartEditRow = (index: number) => {
    setEditingRowIndex(index);
    const row = tableRows[index];
    const initialForm: Record<string, string> = {};
    tableColumns.forEach(c => {
      const val = row[c.column_name];
      if (Array.isArray(val)) {
        initialForm[c.column_name] = val.join(', ');
      } else {
        initialForm[c.column_name] = val !== null ? String(val) : '';
      }
    });
    setEditingRowForm(initialForm);
  };

  const handleSaveRow = async (index: number) => {
    const row = tableRows[index];
    const sets: string[] = [];

    tableColumns.forEach(c => {
      if (c.column_name === 'id') return; // skip identity
      const val = editingRowForm[c.column_name];
      if (c.data_type.includes('[]')) {
        const arrItems = val.split(',').map(v => `"${v.trim().replace(/'/g, "''")}"`).join(',');
        sets.push(`${c.column_name} = '{${arrItems}}'`);
      } else if (c.data_type === 'boolean') {
        sets.push(`${c.column_name} = ${val === 'true' ? 'true' : 'false'}`);
      } else if (c.data_type === 'integer' || c.data_type === 'numeric') {
        sets.push(`${c.column_name} = ${val || 'NULL'}`);
      } else {
        sets.push(`${c.column_name} = '${val.replace(/'/g, "''")}'`);
      }
    });

    const whereClause = row.id ? `id = ${row.id}` : tableColumns.map(c => {
      const origVal = row[c.column_name];
      if (origVal === null) return `${c.column_name} IS NULL`;
      return `${c.column_name} = '${String(origVal).replace(/'/g, "''")}'`;
    }).join(' AND ');

    const sql = `UPDATE ${selectedTable} SET ${sets.join(', ')} WHERE ${whereClause};`;
    const res = await runCustomSql(sql);

    if (res.success) {
      setEditingRowIndex(null);
      handleSelectTable(selectedTable);
    } else {
      alert('Error updating row: ' + res.error);
    }
  };

  const handleDeleteRow = async (index: number) => {
    if (!confirm('Are you sure you want to delete this row?')) return;
    const row = tableRows[index];
    const whereClause = row.id ? `id = ${row.id}` : tableColumns.map(c => {
      const origVal = row[c.column_name];
      if (origVal === null) return `${c.column_name} IS NULL`;
      return `${c.column_name} = '${String(origVal).replace(/'/g, "''")}'`;
    }).join(' AND ');

    const sql = `DELETE FROM ${selectedTable} WHERE ${whereClause};`;
    const res = await runCustomSql(sql);

    if (res.success) {
      handleSelectTable(selectedTable);
    } else {
      alert('Error deleting row: ' + res.error);
    }
  };

  // Create Table
  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName) return;
    const rawName = newTableName.trim().toLowerCase();
    const safeName = rawName.startsWith('port_') ? rawName : `port_${rawName}`;

    const colsSql = newTableCols.map(c => {
      return `${c.name.trim().toLowerCase()} ${c.type}`;
    }).join(', ');

    const sql = `
      CREATE TABLE IF NOT EXISTS ${safeName} (
        id SERIAL PRIMARY KEY,
        ${colsSql},
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
      ALTER TABLE ${safeName} ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Allow public select on ${safeName}" ON ${safeName} FOR SELECT USING (true);
      CREATE POLICY "Allow auth all on ${safeName}" ON ${safeName} FOR ALL USING (auth.role() = 'authenticated');
    `;

    const res = await runCustomSql(sql);
    if (res.success) {
      setShowCreateTableModal(false);
      setNewTableName('');
      setNewTableCols([{ name: 'title', type: 'TEXT' }]);
      loadTablesList();
      handleSelectTable(safeName);
    } else {
      alert('Error creating table: ' + res.error);
    }
  };

  // Edit Site Copy Block
  const handleUpdateSiteCopy = async (key: string, value: string) => {
    setSavingKey(key);
    try {
      const safeVal = value.replace(/'/g, "''");
      const res = await runCustomSql(`
        UPDATE port_site_content 
        SET value = '${safeVal}' 
        WHERE key = '${key}';
      `);
      if (res.success) {
        setSiteContent(prev => ({ ...prev, [key]: value }));
      } else {
        alert('Error updating copy: ' + res.error);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    } finally {
      setSavingKey(null);
    }
  };

  // Projects Management CRUD
  const handleOpenAddProject = () => {
    setEditingProject(null);
    setProjectForm({
      title: '',
      description: '',
      tech: '',
      image: '',
      liveLink: '',
      githubLink: '',
      is_featured: false
    });
    setShowProjectModal(true);
  };

  const handleOpenEditProject = (proj: Project) => {
    setEditingProject(proj);
    // Find featured state from database
    const dbProj = projectsList.find(p => p.id === proj.id) as any;
    setProjectForm({
      id: proj.id,
      title: proj.title,
      description: proj.description,
      tech: proj.tech.join(', '),
      image: proj.image,
      liveLink: proj.liveLink || '',
      githubLink: proj.githubLink || '',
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
        // Update
        const { error } = await supabase
          .from('port_projects')
          .update({
            title: projectForm.title,
            description: projectForm.description,
            tech: techArray,
            image: projectForm.image,
            live_link: projectForm.liveLink,
            github_link: projectForm.githubLink,
            is_featured: projectForm.is_featured
          })
          .eq('id', projectForm.id);

        if (error) throw error;
      } else {
        // Create
        const { error } = await supabase
          .from('port_projects')
          .insert({
            title: projectForm.title,
            description: projectForm.description,
            tech: techArray,
            image: projectForm.image,
            live_link: projectForm.liveLink,
            github_link: projectForm.githubLink,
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
    if (!supabase || !confirm('Are you sure you want to delete this project?')) return;
    try {
      const { error } = await supabase.from('port_projects').delete().eq('id', id);
      if (error) throw error;
      loadDashboardData();
    } catch (err: any) {
      alert('Error deleting project: ' + err.message);
    }
  };

  // Blogs Management CRUD
  const handleOpenAddBlog = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '',
      slug: '',
      summary: '',
      content: '',
      image: '',
      published: true
    });
    setShowBlogModal(true);
  };

  const handleOpenEditBlog = (blog: BlogPostData) => {
    setEditingBlog(blog);
    setBlogForm({
      id: blog.id,
      title: blog.title,
      slug: blog.slug,
      summary: blog.summary || '',
      content: blog.content,
      image: blog.image || '',
      published: blog.published
    });
    setShowBlogModal(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setIsSubmitLoading(true);

    try {
      if (editingBlog) {
        // Update
        const { error } = await supabase
          .from('port_blogs')
          .update({
            title: blogForm.title,
            slug: blogForm.slug,
            summary: blogForm.summary,
            content: blogForm.content,
            image: blogForm.image,
            published: blogForm.published
          })
          .eq('id', blogForm.id);

        if (error) throw error;
      } else {
        // Create
        const { error } = await supabase
          .from('port_blogs')
          .insert({
            title: blogForm.title,
            slug: blogForm.slug,
            summary: blogForm.summary,
            content: blogForm.content,
            image: blogForm.image,
            published: blogForm.published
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
    if (!supabase || !confirm('Are you sure you want to delete this article?')) return;
    try {
      const { error } = await supabase.from('port_blogs').delete().eq('id', id);
      if (error) throw error;
      loadDashboardData();
    } catch (err: any) {
      alert('Error deleting article: ' + err.message);
    }
  };

  const generateSlug = (title: string) => {
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setBlogForm(prev => ({ ...prev, slug }));
  };

  // Rendering Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center text-gray-400">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-semibold text-sm">Authenticating panel...</p>
      </div>
    );
  }

  // Rendering Non-Configured Screen or Login Screen
  if (!session) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="w-full max-w-md bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl text-left">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-white tracking-tighter">
              AYAZ<span className="text-red-500">.</span>DASH
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mt-2">Admin Dashboard Panel</p>
          </div>

          {isConfiguringClient ? (
            <form onSubmit={handleConfigureClient} className="space-y-5">
              <div className="flex items-center space-x-2 text-yellow-500 bg-yellow-500/10 p-3.5 rounded-xl border border-yellow-500/10 text-xs font-semibold">
                <AlertTriangle size={16} className="flex-shrink-0" />
                <span>Local Supabase Keys are not configured in your code. Set them here to login.</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Supabase URL</label>
                <input
                  type="url"
                  value={dbUrlInput}
                  onChange={(e) => setDbUrlInput(e.target.value)}
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Supabase Anon Key</label>
                <input
                  type="text"
                  value={dbKeyInput}
                  onChange={(e) => setDbKeyInput(e.target.value)}
                  placeholder="eyJhbGciOi..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors"
              >
                Connect to Database
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              {loginError && (
                <div className="flex items-center space-x-2 text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/10 text-xs font-semibold">
                  <AlertTriangle size={16} />
                  <span>{loginError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@iamayaz.me"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                    required
                  />
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                    required
                  />
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                </div>
              </div>
              <button
                type="submit"
                disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2"
              >
                {isSubmitLoading ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsConfiguringClient(true)}
                className="w-full text-center text-xs text-gray-500 hover:text-white transition-colors pt-2 block underline"
              >
                Change connection settings
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Rendering DB Initialization Onboarding screen
  if (dbInitialized === false) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center px-6 text-white text-left">
        <div className="w-full max-w-xl bg-white/5 border border-white/10 backdrop-blur-2xl rounded-3xl p-10 shadow-2xl">
          <div className="flex items-center space-x-3 text-red-500 mb-6">
            <Database size={36} />
            <h1 className="text-3xl font-black tracking-tight">Setup Database Tables</h1>
          </div>
          <p className="text-gray-300 text-base leading-relaxed mb-6 font-medium">
            Supabase is successfully connected! However, your database is empty. We need to create the required tables (<code className="bg-white/10 px-1.5 py-0.5 rounded text-red-400 font-mono text-sm">port_*</code>) and seed them with your default skills, projects, and text configurations.
          </p>

          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-2xl p-5 mb-8 text-sm font-semibold leading-relaxed flex items-start space-x-3">
            <AlertTriangle className="flex-shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold mb-1">Make sure you have created the SQL Function!</p>
              <p className="text-xs text-yellow-500/80">
                You must have added the <code className="font-mono bg-white/5 px-1 py-0.5 rounded">port_execute_sql</code> function in your Supabase SQL editor. If you haven't, this automated initialization will fail. Refer to <code className="font-mono bg-white/5 px-1 py-0.5 rounded">lib/sql_setup.sql</code> in your codebase.
              </p>
            </div>
          </div>

          <button
            onClick={initializeDatabase}
            disabled={isSubmitLoading}
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl text-sm transition-all flex items-center justify-center space-x-3 w-full"
          >
            {isSubmitLoading ? (
              <>
                <RefreshCw className="animate-spin" size={18} />
                <span>Initializing Database & Copying Constants...</span>
              </>
            ) : (
              <>
                <Database size={18} />
                <span>Auto-Initialize Tables & Content</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Dashboard Main View
  return (
    <div className="min-h-screen bg-gray-950 flex text-white text-left font-sans">
      {/* Sidebar navigation */}
      <aside className="w-64 bg-black/60 border-r border-white/5 flex flex-col p-6">
        <div className="mb-10 px-2">
          <h2 className="text-xl font-black tracking-tighter">
            AYAZ<span className="text-red-500">.</span>DASH
          </h2>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-1">Management Portal</p>
        </div>

        <nav className="space-y-1 flex-grow">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'overview' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard size={16} />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('site_text')}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'site_text' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Settings size={16} />
            <span>Site Content Copy</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'projects' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FolderGit2 size={16} />
            <span>Projects CRUD</span>
          </button>

          <button
            onClick={() => setActiveTab('blogs')}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'blogs' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen size={16} />
            <span>Blogs Copywriter</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'database' ? 'bg-red-600 text-white shadow-lg shadow-red-600/10' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Database size={16} />
            <span>Tables Explorer</span>
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-bold text-gray-400 hover:text-red-500 hover:bg-red-500/5 transition-all mt-auto"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main panel body */}
      <main className="flex-grow p-10 overflow-y-auto max-w-7xl">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            <div>
              <h1 className="text-3xl font-black tracking-tight">Overview Dashboard</h1>
              <p className="text-sm text-gray-500 font-medium mt-1">Status, statistics, and quick operations summary.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">Projects</span>
                <span className="text-4xl font-black text-white">{projectsList.length}</span>
                <span className="text-xs text-gray-400 mt-4">Loaded from Supabase</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">Blogs</span>
                <span className="text-4xl font-black text-white">{blogsList.length}</span>
                <span className="text-xs text-gray-400 mt-4">Published & Drafts</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">Schema Tables</span>
                <span className="text-4xl font-black text-white">{tables.length}</span>
                <span className="text-xs text-gray-400 mt-4">Prefixed with port_</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                <span className="text-xs uppercase font-black tracking-widest text-gray-500 mb-2">Database Status</span>
                <span className="text-sm font-black text-green-500 flex items-center gap-1.5 mt-2">
                  <Check size={16} /> Online
                </span>
                <span className="text-[10px] text-gray-400 mt-5 truncate">{supabase?.supabaseUrl}</span>
              </div>
            </div>

            {/* Quick guide card */}
            <div className="bg-gradient-to-r from-red-950/20 to-gray-900 border border-white/5 rounded-[2rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="text-xl font-bold text-white">Full Subdomain Configured</h3>
                <p className="text-sm text-gray-400 leading-relaxed font-medium">
                  The router detects hostname environments. The blog list is served dynamically at <code className="bg-white/10 text-white px-1.5 py-0.5 rounded font-mono text-xs">blog.iamayaz.me</code>, and the admin dashboard loads at <code className="bg-white/10 text-white px-1.5 py-0.5 rounded font-mono text-xs">login.iamaya.me</code>.
                </p>
              </div>
              <button 
                onClick={() => setActiveTab('site_text')}
                className="bg-white text-black hover:bg-red-600 hover:text-white font-black px-6 py-3.5 rounded-full text-xs uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2"
              >
                Edit Site Content <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* SITE CONTENT COPY EDITOR TAB */}
        {activeTab === 'site_text' && (
          <div className="space-y-10">
            <div>
              <h1 className="text-3xl font-black tracking-tight">Site Content Copy</h1>
              <p className="text-sm text-gray-500 font-medium mt-1">100% of the website's text labels, headers, descriptions, and CTA links.</p>
            </div>

            <div className="space-y-8">
              {['hero', 'about', 'contact', 'socials', 'general'].map((group) => {
                const groupKeys = Object.keys(siteContent).filter(k => {
                  if (group === 'general') {
                    return !k.startsWith('hero_') && !k.startsWith('about_') && !k.startsWith('contact_') && !k.startsWith('social_');
                  }
                  return k.startsWith(`${group}_`);
                });

                if (groupKeys.length === 0) return null;

                return (
                  <div key={group} className="bg-white/5 border border-white/5 rounded-[2rem] p-8 space-y-6">
                    <h2 className="text-lg font-black uppercase tracking-wider text-red-500 border-b border-white/5 pb-3">
                      {group} Section
                    </h2>

                    <div className="grid grid-cols-1 gap-6">
                      {groupKeys.map((key) => {
                        const val = siteContent[key];
                        const isTextarea = val.length > 50;

                        return (
                          <div key={key} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{key.replace(`${group}_`, '').replace(/_/g, ' ')}</label>
                              <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded">{key}</span>
                            </div>
                            <div className="flex gap-3">
                              {isTextarea ? (
                                <textarea
                                  value={val}
                                  onChange={(e) => setSiteContent({ ...siteContent, [key]: e.target.value })}
                                  rows={3}
                                  className="flex-grow bg-black/40 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-red-600 transition-colors"
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) => setSiteContent({ ...siteContent, [key]: e.target.value })}
                                  className="flex-grow bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-600 transition-colors"
                                />
                              )}
                              <button
                                onClick={() => handleUpdateSiteCopy(key, val)}
                                disabled={savingKey === key}
                                className="bg-white text-black hover:bg-red-600 hover:text-white px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center min-w-[100px]"
                              >
                                {savingKey === key ? (
                                  <RefreshCw className="animate-spin" size={14} />
                                ) : (
                                  <>
                                    <Save size={14} className="mr-1.5" /> Save
                                  </>
                                )}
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

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Manage Projects</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Create, edit, and delete project items featured in the portfolio.</p>
              </div>
              <button
                onClick={handleOpenAddProject}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg shadow-red-600/10"
              >
                <Plus size={16} />
                <span>Add Project</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projectsList.map((p) => (
                <div key={p.id} className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between hover:border-white/10 transition-colors">
                  <div>
                    <div className="aspect-video rounded-2xl overflow-hidden bg-black/40 mb-4 relative">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3 bg-red-600 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full">
                        ID: {p.id}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{p.title}</h3>
                    <p className="text-sm text-gray-400 font-medium mb-4 line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {p.tech.map((t) => (
                        <span key={t} className="text-[10px] font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded text-gray-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4 border-t border-white/5">
                    <button
                      onClick={() => handleOpenEditProject(p)}
                      className="flex-grow bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center space-x-1.5"
                    >
                      <Edit2 size={12} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteProject(p.id)}
                      className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl px-4 py-3 text-xs font-bold transition-all flex items-center justify-center"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOGS TAB */}
        {activeTab === 'blogs' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Manage Articles</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Write, publish, and delete blog articles using a rich editor.</p>
              </div>
              <button
                onClick={handleOpenAddBlog}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 shadow-lg shadow-red-600/10"
              >
                <Plus size={16} />
                <span>Write Article</span>
              </button>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-[2rem] overflow-hidden">
              {blogsList.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="font-bold">No articles written yet</p>
                  <p className="text-xs text-gray-400 mt-1">Click Write Article to create your first markdown post.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5 text-left">
                  {blogsList.map((blog) => (
                    <div key={blog.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center space-x-3">
                          <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            blog.published ? 'bg-green-500/15 text-green-400 border border-green-500/10' : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/10'
                          }`}>
                            {blog.published ? 'Published' : 'Draft'}
                          </span>
                          <span className="text-xs text-gray-500 font-bold">
                            {new Date(blog.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white">{blog.title}</h3>
                        <p className="text-xs text-gray-400 font-mono">Slug: {blog.slug}</p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenEditBlog(blog)}
                          className="bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl px-4 py-3 text-xs font-bold transition-all flex items-center space-x-1.5"
                        >
                          <Edit2 size={12} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(blog.id)}
                          className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl p-3 text-xs font-bold transition-all"
                        >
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

        {/* DATABASE EXPLORER TAB */}
        {activeTab === 'database' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black tracking-tight">Tables Explorer</h1>
                <p className="text-sm text-gray-500 font-medium mt-1">Create custom tables, view fields, and edit data in real-time.</p>
              </div>
              <button
                onClick={() => setShowCreateTableModal(true)}
                className="bg-white text-black hover:bg-red-600 hover:text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all flex items-center space-x-2 self-start"
              >
                <Plus size={16} />
                <span>Create Table</span>
              </button>
            </div>

            {/* Selector Row */}
            <div className="flex flex-wrap gap-2">
              {tables.map(t => (
                <button
                  key={t}
                  onClick={() => handleSelectTable(t)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                    selectedTable === t 
                      ? 'bg-red-600/10 border-red-600 text-red-500 font-black' 
                      : 'bg-white/5 border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Records Explorer Area */}
            {selectedTable && (
              <div className="bg-white/5 border border-white/5 rounded-[2rem] p-8 space-y-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <h3 className="text-lg font-black text-white">{selectedTable} Columns & Rows</h3>
                  <button
                    onClick={() => {
                      setNewRowForm({});
                      setShowAddRowModal(true);
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Row
                  </button>
                </div>

                {/* Table schema summary bar */}
                <div className="flex flex-wrap gap-2 text-[10px] text-gray-400">
                  <span className="font-bold uppercase tracking-wider text-gray-500 mr-2">Columns:</span>
                  {tableColumns.map(c => (
                    <span key={c.column_name} className="bg-black/40 border border-white/5 px-2.5 py-1 rounded-full font-mono">
                      {c.column_name} <span className="text-red-400">({c.data_type})</span>
                    </span>
                  ))}
                </div>

                {/* Spreadsheet Data Grid */}
                <div className="overflow-x-auto border border-white/5 rounded-2xl bg-black/40">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/5 text-gray-400 text-xs font-bold uppercase tracking-widest">
                        {tableColumns.map(c => (
                          <th key={c.column_name} className="p-4 font-mono">{c.column_name}</th>
                        ))}
                        <th className="p-4 w-32 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {tableRows.length === 0 ? (
                        <tr>
                          <td colSpan={tableColumns.length + 1} className="p-8 text-center text-gray-500 font-bold">
                            No rows found in this table.
                          </td>
                        </tr>
                      ) : (
                        tableRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            {tableColumns.map(col => {
                              const val = row[col.column_name];
                              const isEditing = editingRowIndex === idx;

                              return (
                                <td key={col.column_name} className="p-4 font-mono text-xs max-w-xs truncate">
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      value={editingRowForm[col.column_name] || ''}
                                      onChange={(e) => setEditingRowForm({
                                        ...editingRowForm,
                                        [col.column_name]: e.target.value
                                      })}
                                      className="w-full bg-black border border-white/20 rounded px-2.5 py-1.5 text-white focus:outline-none focus:border-red-600 text-xs"
                                    />
                                  ) : (
                                    Array.isArray(val) ? val.join(', ') : val !== null ? String(val) : <span className="text-gray-600 italic">null</span>
                                  )}
                                </td>
                              );
                            })}

                            <td className="p-4 text-right whitespace-nowrap">
                              {editingRowIndex === idx ? (
                                <div className="flex justify-end space-x-1.5">
                                  <button
                                    onClick={() => handleSaveRow(idx)}
                                    className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors"
                                  >
                                    <Check size={14} />
                                  </button>
                                  <button
                                    onClick={() => setEditingRowIndex(null)}
                                    className="bg-white/10 text-white p-2 rounded-lg hover:bg-white/20 transition-colors"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex justify-end space-x-1.5">
                                  <button
                                    onClick={() => handleStartEditRow(idx)}
                                    className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteRow(idx)}
                                    className="text-red-400 hover:text-red-500 p-2 rounded-lg transition-colors"
                                  >
                                    <Trash2 size={14} />
                                  </button>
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

      {/* Dynamic Form Modals */}

      {/* Projects Form Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">
                {editingProject ? 'Modify Project' : 'New Project Card'}
              </h3>
              <button onClick={() => setShowProjectModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Project Title</label>
                <input
                  type="text"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  placeholder="AI Absent Notifier"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  placeholder="Write a brief overview of this project..."
                  rows={3}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-white text-sm focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tech Stack (comma-separated)</label>
                <input
                  type="text"
                  value={projectForm.tech}
                  onChange={(e) => setProjectForm({ ...projectForm, tech: e.target.value })}
                  placeholder="React, Supabase, TypeScript, Node.js"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Image URL</label>
                <input
                  type="text"
                  value={projectForm.image}
                  onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Live View URL</label>
                  <input
                    type="text"
                    value={projectForm.liveLink}
                    onChange={(e) => setProjectForm({ ...projectForm, liveLink: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Github Repository URL</label>
                  <input
                    type="text"
                    value={projectForm.githubLink}
                    onChange={(e) => setProjectForm({ ...projectForm, githubLink: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_featured"
                  checked={projectForm.is_featured}
                  onChange={(e) => setProjectForm({ ...projectForm, is_featured: e.target.checked })}
                  className="rounded bg-black border-white/10 text-red-600 focus:ring-0 focus:ring-offset-0 h-4 w-4"
                />
                <label htmlFor="is_featured" className="text-sm text-gray-300 font-bold cursor-pointer">Feature on Home Page</label>
              </div>

              <button
                type="submit"
                disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2"
              >
                {isSubmitLoading ? (
                  <RefreshCw className="animate-spin" size={16} />
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Project Card</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Blogs Form Modal */}
      {showBlogModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-4xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">
                {editingBlog ? 'Edit Log Entry' : 'Compose Log Entry'}
              </h3>
              <button onClick={() => setShowBlogModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Article Title</label>
                  <input
                    type="text"
                    value={blogForm.title}
                    onChange={(e) => {
                      setBlogForm({ ...blogForm, title: e.target.value });
                      if (!editingBlog) generateSlug(e.target.value);
                    }}
                    placeholder="Refactoring full-stack platforms"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">URL Slug</label>
                  <input
                    type="text"
                    value={blogForm.slug}
                    onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                    placeholder="refactoring-fullstack-platforms"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Cover Image URL</label>
                <input
                  type="text"
                  value={blogForm.image}
                  onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Brief Summary</label>
                <input
                  type="text"
                  value={blogForm.summary}
                  onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })}
                  placeholder="A quick summary of the article contents for the preview card..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Markdown Content</label>
                <textarea
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  placeholder="Write your article in markdown. Use # for headers, - for bullets, and ``` code block for snippets..."
                  rows={10}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3.5 text-white text-sm font-mono focus:outline-none focus:border-red-600"
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="published"
                  checked={blogForm.published}
                  onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })}
                  className="rounded bg-black border-white/10 text-red-600 focus:ring-0 focus:ring-offset-0 h-4 w-4"
                />
                <label htmlFor="published" className="text-sm text-gray-300 font-bold cursor-pointer">Publish Immediately</label>
              </div>

              <button
                type="submit"
                disabled={isSubmitLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors flex items-center justify-center space-x-2"
              >
                {isSubmitLoading ? (
                  <RefreshCw className="animate-spin" size={16} />
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Log Article</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Database Explorer Row Modal */}
      {showAddRowModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-lg bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">Add Row to {selectedTable}</h3>
              <button onClick={() => setShowAddRowModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddRow} className="space-y-4">
              {tableColumns.map(c => {
                if (c.column_name === 'id') return null; // skip auto-identity
                return (
                  <div key={c.column_name}>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                      {c.column_name} <span className="text-[10px] text-gray-500 font-mono">({c.data_type})</span>
                    </label>
                    <input
                      type="text"
                      value={newRowForm[c.column_name] || ''}
                      onChange={(e) => setNewRowForm({ ...newRowForm, [c.column_name]: e.target.value })}
                      placeholder={c.data_type.includes('[]') ? 'val1, val2, val3' : c.data_type === 'boolean' ? 'true / false' : ''}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none"
                    />
                  </div>
                );
              })}

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors mt-6"
              >
                Insert Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Schema Table Modal */}
      {showCreateTableModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-[1000] text-left">
          <div className="w-full max-w-xl bg-gray-900 border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-4">
              <h3 className="text-xl font-black text-white">Create Custom Schema Table</h3>
              <button onClick={() => setShowCreateTableModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Table Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-500 font-mono text-sm">port_</span>
                  <input
                    type="text"
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="custom_entries"
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-14 pr-4 py-3 text-white text-sm focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-400 uppercase">Columns List</label>
                  <button
                    type="button"
                    onClick={() => setNewTableCols([...newTableCols, { name: '', type: 'TEXT' }])}
                    className="text-xs text-red-500 font-bold hover:underline"
                  >
                    + Add Column
                  </button>
                </div>

                <div className="bg-black/30 border border-white/5 p-4 rounded-2xl text-xs font-mono text-gray-500 mb-2">
                  id SERIAL PRIMARY KEY (automatic)
                </div>

                {newTableCols.map((col, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={col.name}
                      onChange={(e) => {
                        const copy = [...newTableCols];
                        copy[idx].name = e.target.value;
                        setNewTableCols(copy);
                      }}
                      placeholder="column_name"
                      className="flex-grow bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none font-mono"
                      required
                    />
                    <select
                      value={col.type}
                      onChange={(e) => {
                        const copy = [...newTableCols];
                        copy[idx].type = e.target.value;
                        setNewTableCols(copy);
                      }}
                      className="bg-black border border-white/10 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none font-mono"
                    >
                      <option value="TEXT">TEXT</option>
                      <option value="INTEGER">INTEGER</option>
                      <option value="BOOLEAN">BOOLEAN</option>
                      <option value="TEXT[]">TEXT[] (array)</option>
                      <option value="TIMESTAMP WITH TIME ZONE">TIMESTAMP</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = newTableCols.filter((_, i) => i !== idx);
                        setNewTableCols(copy);
                      }}
                      className="text-red-500 hover:bg-red-500/10 p-2.5 rounded-xl"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                <div className="bg-black/30 border border-white/5 p-4 rounded-2xl text-xs font-mono text-gray-500">
                  created_at TIMESTAMP (automatic)
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition-colors mt-4"
              >
                Execute Table Creation SQL
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
