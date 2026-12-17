import { useEffect, useState } from 'react';
import Markdown from 'react-markdown';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import { getBlogPostBySlug, type BlogPostData } from '../lib/supabase';
import { SEO } from '../lib/useSEO';
import Machine from './Machine';
import { blogDomain } from './Site';

function decodeSlug(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export default function BlogPost({ articleSlug }: { articleSlug?: string }) {
  const { slug: routeSlug } = useParams();
  const slug = articleSlug ? decodeSlug(articleSlug) : routeSlug;
  const Heading = articleSlug ? 'h2' : 'h1';
  const [post, setPost] = useState<BlogPostData | null>();
  const [label, setLabel] = useState('Share');
  useEffect(() => {
    let active = true;
    getBlogPostBySlug(slug!).then((data) => {
      if (!active) return;
      setPost(data);
      if (data && blogDomain) SEO.blogSubdomainPost(data);
    });
    return () => {
      active = false;
    };
  }, [slug]);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: post?.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setLabel('Link copied');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setLabel('Copy the URL to share');
    }
  }
  return (
    <article className="page wrap article">
      {blogDomain && (
        <Link className="line-link" to="/">
          <ArrowLeft size={16} /> All articles
        </Link>
      )}
      {post ? (
        <>
          <Heading className="article-title">{post.title}</Heading>
          <div className="byline mono">
            Mohammed Ayaz{' '}
            {post.created_at &&
              ' / ' + new Date(post.created_at).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
          </div>
          {post.image && <img src={post.image} alt="" />}
          {post.id === -1 && post.slug === 'retro-computer' && (
            <figure className="turntable">
              <Machine />
            </figure>
          )}
          <Markdown>{post.content}</Markdown>
          <button onClick={share} className="pill">
            {label}
            <Share2 size={17} />
          </button>
        </>
      ) : (
        <p>{post === null ? 'Article not found.' : 'Loading…'}</p>
      )}
    </article>
  );
}
