import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Github, Linkedin, Instagram, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_SITE_CONTENT, getAllSiteContent } from '../lib/supabase';

export const blogDomain = ['blog.iamayaz.me', 'blog.iamaya.me'].includes(location.hostname);
const Site = createContext(DEFAULT_SITE_CONTENT);
export const useSite = () => useContext(Site);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [copy, setCopy] = useState(DEFAULT_SITE_CONTENT);
  useEffect(() => {
    getAllSiteContent().then(setCopy);
  }, []);
  return <Site.Provider value={copy}>{children}</Site.Provider>;
}

export function PortfolioLink({
  path,
  children,
  className,
}: {
  path: string;
  children: ReactNode;
  className?: string;
}) {
  return blogDomain ? (
    <a className={className} href={'https://iamayaz.me' + path}>
      {children}
    </a>
  ) : (
    <Link className={className} to={path}>
      {children}
    </Link>
  );
}

export function Socials({ icons = false }) {
  const copy = useSite();
  return (
    <div className={icons ? 'social-icons' : 'social-links'}>
      {[
        { name: 'GitHub', url: copy.social_github, Icon: Github },
        { name: 'LinkedIn', url: copy.social_linkedin, Icon: Linkedin },
        { name: 'Instagram', url: copy.social_instagram, Icon: Instagram },
      ].map(
        ({ name, url, Icon }) =>
          url && (
            <a key={name} href={url} aria-label={name} target="_blank" rel="noreferrer">
              {icons ? (
                <Icon size={21} strokeWidth={1.85} />
              ) : (
                <>
                  {name} <ArrowUpRight size={16} />
                </>
              )}
            </a>
          ),
      )}
    </div>
  );
}

export function Star() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="star">
      {[0, 30, 60, 90, 120, 150].map((a) => (
        <path key={a} transform={`rotate(${a} 20 20)`} d="M20 0v40" stroke="currentColor" strokeWidth={5} />
      ))}
    </svg>
  );
}
