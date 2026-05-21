import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getBlogPostBySlug, BlogPostData } from '../lib/supabase';
import { Calendar, Clock, ArrowLeft, BookOpen, Share2 } from 'lucide-react';
import { SEO } from '../lib/useSEO';

const BlogPost: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<BlogPostData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const isBlogSubdomain = window.location.hostname === 'blog.iamayaz.me';

  useEffect(() => {
    async function loadPost() {
      if (!slug) return;
      try {
        const post = await getBlogPostBySlug(slug);
        setBlog(post);
        if (post) {
          if (isBlogSubdomain) {
            SEO.blogSubdomainPost(post);
          } else {
            SEO.blogPost(post);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPost();
  }, [slug, isBlogSubdomain]);

  const calculateReadingTime = (text: string): string => {
    const wordsPerMinute = 200;
    const words = text.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        text: blog?.summary,
        url: window.location.href
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  // Safe Simple Markdown Parser
  const parseMarkdown = (markdown: string) => {
    const lines = markdown.split('\n');
    let inCodeBlock = false;
    let codeContent: string[] = [];

    return lines.map((line, idx) => {
      // Code Block Handling
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const content = codeContent.join('\n');
          codeContent = [];
          return (
            <pre key={idx} className="bg-gray-950 text-gray-100 p-6 rounded-2xl my-6 overflow-x-auto text-sm font-mono leading-relaxed border border-gray-800">
              <code>{content}</code>
            </pre>
          );
        } else {
          inCodeBlock = true;
          return null;
        }
      }

      if (inCodeBlock) {
        codeContent.push(line);
        return null;
      }

      const trimmed = line.trim();

      // Empty Lines
      if (!trimmed) return <div key={idx} className="h-4" />;

      // Headers
      if (trimmed.startsWith('# ')) {
        return <h1 key={idx} className="text-3xl md:text-5xl font-black text-gray-900 mt-10 mb-4 tracking-tight leading-tight">{trimmed.slice(2)}</h1>;
      }
      if (trimmed.startsWith('## ')) {
        return <h2 key={idx} className="text-2xl md:text-3xl font-black text-gray-900 mt-8 mb-4 tracking-tight">{trimmed.slice(3)}</h2>;
      }
      if (trimmed.startsWith('### ')) {
        return <h3 key={idx} className="text-xl md:text-2xl font-black text-gray-900 mt-6 mb-3 tracking-tight">{trimmed.slice(4)}</h3>;
      }

      // Blockquotes
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote key={idx} className="border-l-4 border-red-600 bg-gray-50/50 pl-5 py-3 pr-2 italic my-6 text-gray-700 text-lg rounded-r-xl">
            {trimmed.slice(2)}
          </blockquote>
        );
      }

      // List Items
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <ul key={idx} className="list-disc pl-6 my-2 text-gray-700 font-medium">
            <li className="mb-1">{trimmed.slice(2)}</li>
          </ul>
        );
      }

      // Regular Paragraphs with Bold & Italic inline replacements
      let htmlContent = trimmed
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code class="bg-gray-100 text-red-600 px-1.5 py-0.5 rounded font-mono text-sm">$1</code>');

      return (
        <p
          key={idx}
          className="text-gray-700 text-base md:text-lg leading-relaxed font-medium mb-6"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      );
    }).filter(el => el !== null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col justify-center items-center py-24 text-gray-400">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-semibold text-sm">Loading article...</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col justify-center items-center py-24 px-6 text-center">
        <BookOpen className="text-gray-300 mb-6" size={48} />
        <h3 className="text-2xl font-black text-gray-900 mb-2">Article Not Found</h3>
        <p className="text-gray-500 max-w-sm mb-8 font-medium">
          The article you are looking for might have been removed or the URL is incorrect.
        </p>
        <button
          onClick={() => isBlogSubdomain ? navigate('/') : navigate('/blog')}
          className="text-xs font-black uppercase tracking-[0.2em] bg-red-600 text-white px-8 py-4 rounded-full hover:bg-black transition-colors"
        >
          Back to Articles
        </button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50/50 ${isBlogSubdomain ? 'pt-6' : 'pt-28'} pb-24 px-6`}>
      {/* Dynamic Subdomain Header */}
      {isBlogSubdomain && (
        <header className="max-w-4xl mx-auto mb-12 flex justify-between items-center border-b pb-6 border-gray-200/60">
          <Link to="/" className="text-2xl font-black tracking-tighter">
            Blog
          </Link>
          <a
            href="https://iamayaz.me"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-black uppercase tracking-[0.2em] bg-black text-white px-5 py-2.5 rounded-full hover:bg-red-600 transition-colors"
          >
            Portfolio
          </a>
        </header>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Back Link */}
        <button
          onClick={() => isBlogSubdomain ? navigate('/') : navigate('/blog')}
          className="flex items-center text-xs font-black tracking-[0.2em] uppercase text-gray-500 hover:text-red-600 transition-colors mb-8"
        >
          <ArrowLeft size={14} className="mr-2" /> Back to Articles
        </button>

        {/* Article Meta */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold text-gray-400 mb-6 uppercase tracking-wider">
          <span className="flex items-center">
            <Calendar size={12} className="mr-1.5 text-gray-400" />
            {new Date(blog.created_at).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          <span className="flex items-center">
            <Clock size={12} className="mr-1.5 text-gray-400" />
            {calculateReadingTime(blog.content)}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 tracking-tight leading-tight mb-8">
          {blog.title}
        </h1>

        {/* Header Image */}
        {blog.image && (
          <div className="aspect-[21/9] rounded-[2rem] overflow-hidden mb-12 bg-gray-100 shadow-sm border border-gray-200/50">
            <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Main content body */}
          <div className="lg:col-span-3 prose prose-red max-w-none text-left">
            {parseMarkdown(blog.content)}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-gray-200/60 pt-8 lg:pt-0 lg:pl-8 text-left">
            <div className="sticky top-28 space-y-8">
              {/* Author */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-3">Written By</h4>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center font-bold text-red-600">
                    MA
                  </div>
                  <div>
                    <h5 className="font-bold text-gray-900 text-sm">Mohammed Ayaz</h5>
                    <p className="text-xs text-gray-400">Founder & CS Dev</p>
                  </div>
                </div>
              </div>

              {/* Share */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 mb-3">Share Article</h4>
                <button
                  onClick={handleShare}
                  className="flex items-center space-x-2 text-xs font-black uppercase tracking-[0.2em] bg-white border border-gray-200/80 hover:border-red-600 px-5 py-3 rounded-full text-gray-700 hover:text-red-600 transition-colors w-full justify-center"
                >
                  <Share2 size={12} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
