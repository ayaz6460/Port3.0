import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { getBlogs, type BlogPostData } from '../lib/supabase';
import { SEO } from '../lib/useSEO';
import { Star, blogDomain } from './Site';

export default function BlogList() {
  const [posts, setPosts] = useState<BlogPostData[] | null>(null);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') || '');
  useEffect(() => {
    if (blogDomain) SEO.blogSubdomain();
    else SEO.blog();
    getBlogs().then(setPosts);
  }, []);
  const filtered = posts?.filter((p) =>
    (p.title + ' ' + p.summary).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="wrap page">
      <Star />
      <div className="blog-head">
        <h1 className="headline">
          Blog<span className="period">.</span>
        </h1>
        <label>
          <Search size={20} />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
            }}
          />
        </label>
      </div>
      {filtered?.map((post) => (
        <Link className="post-link" key={post.id} to={(blogDomain ? '/' : '/blog/') + post.slug}>
          <span className="mono">
            {Math.max(1, Math.ceil(post.content.split(/\s+/).length / 200))} min read
          </span>
          <div>
            <h2>{post.title}</h2>
            <p>{post.summary}</p>
          </div>
          <ArrowUpRight />
        </Link>
      ))}
      <p role="status">
        {!posts
          ? 'Loading…'
          : posts.length === 0
            ? 'No articles yet.'
            : filtered?.length === 0
              ? 'No articles match your search.'
              : ''}
      </p>
    </section>
  );
}
