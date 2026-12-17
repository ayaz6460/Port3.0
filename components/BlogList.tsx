import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { getBlogs, type BlogPostData } from '../lib/supabase';
import { SEO } from '../lib/useSEO';
import { blogDomain } from './Site';
import { Reveal } from './Motion';

const BlogPost = lazy(() => import('./BlogPost'));

function Reader({ slug }: { slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const { state } = useLocation();
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function close() {
    if (state?.fromList) navigate(-1);
    else navigate('#blog', { replace: true });
  }
  return (
    <dialog
      ref={dialog}
      className="reader"
      aria-label="Blog article"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="reader-bar">
        <span className="mono">Mohammed Ayaz / Blog</span>
        <button type="button" className="round" onClick={close} aria-label="Close article">
          <X size={19} />
        </button>
      </div>
      <Suspense fallback={<p className="wrap">Loading…</p>}>
        <BlogPost key={slug} articleSlug={slug} />
      </Suspense>
    </dialog>
  );
}

export default function BlogList() {
  const [posts, setPosts] = useState<BlogPostData[] | null>(null);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') || '');
  const { hash } = useLocation();
  const article = !blogDomain && hash.startsWith('#blog/') ? hash.slice(6) : '';
  const Heading = blogDomain ? 'h1' : 'h2';
  useEffect(() => {
    if (blogDomain) SEO.blogSubdomain();
    getBlogs().then(setPosts);
  }, []);
  const filtered = posts?.filter((p) =>
    (p.title + ' ' + p.summary).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section id="blog" className={blogDomain ? 'wrap page' : 'wrap chapter'}>
      <div className="blog-head">
        <Heading className="headline">
          <Reveal>
            Blog<span className="period">.</span>
          </Reveal>
        </Heading>
        <label>
          <Search size={20} />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (blogDomain) setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
            }}
          />
        </label>
      </div>
      {filtered?.map((post) => (
        <Link
          className="post-link"
          key={post.id}
          to={(blogDomain ? '/' : '#blog/') + encodeURIComponent(post.slug)}
          state={{ fromList: true }}
        >
          <span className="mono">
            {Math.max(1, Math.ceil(post.content.split(/\s+/).length / 200))} min read
          </span>
          <div>
            <h3>
              <Reveal>{post.title}</Reveal>
            </h3>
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
      {article && <Reader slug={article} />}
    </section>
  );
}
