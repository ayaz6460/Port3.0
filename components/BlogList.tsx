import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBlogs, BlogPostData } from '../lib/supabase';
import { Search, Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { SEO } from '../lib/useSEO';

const BlogList: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPostData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const isBlogSubdomain = window.location.hostname === 'blog.iamayaz.me';

  useEffect(() => {
    // Apply page SEO
    if (isBlogSubdomain) {
      SEO.blogSubdomain();
    } else {
      SEO.blog();
    }

    async function loadBlogs() {
      try {
        const fetchedBlogs = await getBlogs();
        setBlogs(fetchedBlogs);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBlogs();
  }, [isBlogSubdomain]);

  const filteredBlogs = blogs.filter(blog =>
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (blog.summary && blog.summary.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const calculateReadingTime = (text: string): string => {
    const wordsPerMinute = 200;
    const words = text.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  return (
    <div className={`min-h-screen bg-gray-50/50 ${isBlogSubdomain ? 'pt-6' : 'pt-28'} pb-24 px-6`}>
      {/* Dynamic Subdomain Header */}
      {isBlogSubdomain && (
        <header className="max-w-7xl mx-auto mb-16 flex justify-between items-center border-b pb-6 border-gray-200/60">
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

      <div className="max-w-7xl mx-auto">
        {/* Title Section */}
        <div className="mb-12 text-center md:text-left">
          <span className="inline-block px-4 py-1.5 mb-4 text-[10px] md:text-xs font-black tracking-widest text-red-600 uppercase bg-red-50 rounded-full">
            Articles & Insights
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 tracking-tight mb-4">
            The Dev Log.
          </h1>
          <p className="max-w-xl text-gray-500 text-sm md:text-base leading-relaxed font-medium">
            Thoughts, tutorials, and case studies about building modern applications, AI integration, and systems architecture.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md mb-16 shadow-sm rounded-2xl">
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-200/80 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-red-600 transition-all font-medium"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        </div>

        {/* Blog Grid */}
        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-24 text-gray-400">
            <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="font-semibold text-sm">Loading articles...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-24 bg-white border border-gray-100 rounded-3xl p-10 max-w-lg mx-auto shadow-sm">
            <BookOpen className="mx-auto text-gray-300 mb-6" size={48} />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No articles found</h3>
            <p className="text-gray-500 text-sm font-medium">
              We couldn't find any articles matching your search criteria. Check back later!
            </p>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.1 } }
            }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredBlogs.map((blog) => (
              <motion.article
                key={blog.id}
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
                }}
                className="bg-white rounded-[2rem] border border-gray-100/60 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
              >
                {/* Blog Image */}
                <div className="aspect-[16/10] relative overflow-hidden bg-gray-100">
                  {blog.image ? (
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                      <BookOpen size={48} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>

                {/* Content */}
                <div className="p-8 flex-grow flex flex-col">
                  {/* Meta */}
                  <div className="flex items-center space-x-4 text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider">
                    <span className="flex items-center">
                      <Calendar size={12} className="mr-1.5 text-gray-400" />
                      {new Date(blog.created_at).toLocaleDateString('en-US', {
                        month: 'short',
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
                  <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight group-hover:text-red-600 transition-colors line-clamp-2">
                    {blog.title}
                  </h3>

                  {/* Summary */}
                  <p className="text-gray-500 text-sm font-medium leading-relaxed mb-6 line-clamp-3">
                    {blog.summary || 'Read the full article to learn more about this topic.'}
                  </p>

                  {/* Button */}
                  <div className="mt-auto pt-4 border-t border-gray-50 flex items-center">
                    <Link
                      to={isBlogSubdomain ? `/${blog.slug}` : `/blog/${blog.slug}`}
                      className="text-xs font-black uppercase tracking-[0.2em] text-red-600 flex items-center group-hover:translate-x-2 transition-transform duration-300"
                    >
                      Read Article <ArrowRight size={14} className="ml-2" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BlogList;
