/**
 * useSEO — Dynamic meta tag injection hook
 * Covers: <title>, description, og:*, twitter:*, canonical, JSON-LD
 */

interface SEOOptions {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  keywords?: string;
  publishedTime?: string;
  author?: string;
  jsonLd?: object;
}

function setMeta(selector: string, attr: string, value: string, attrKey = 'content') {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr === 'name' ? 'name' : 'property', selector.match(/\[(?:name|property)="([^"]+)"\]/)?.[1] || '');
    document.head.appendChild(el);
  }
  el.setAttribute(attrKey, value);
}

function setLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(data: object, id = 'json-ld-main') {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function applySEO(opts: SEOOptions) {
  const {
    title,
    description,
    url,
    image = 'https://iamayaz.me/icon.jpeg',
    type = 'website',
    keywords = 'Mohammed Ayaz, full stack developer, portfolio, React, Node.js, Supabase, Engimos, Xovaxy',
    publishedTime,
    author = 'Mohammed Ayaz',
    jsonLd,
  } = opts;

  const siteName = 'Mohammed Ayaz';
  const twitterHandle = '@iam_ayaz07';

  // Title
  document.title = title;

  // Basic meta
  setMeta('meta[name="description"]', 'name', description);
  setMeta('meta[name="keywords"]', 'name', keywords);
  setMeta('meta[name="author"]', 'name', author);
  setMeta('meta[name="robots"]', 'name', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');

  // Open Graph
  setMeta('meta[property="og:title"]', 'property', title);
  setMeta('meta[property="og:description"]', 'property', description);
  setMeta('meta[property="og:url"]', 'property', url);
  setMeta('meta[property="og:image"]', 'property', image);
  setMeta('meta[property="og:image:width"]', 'property', '1200');
  setMeta('meta[property="og:image:height"]', 'property', '630');
  setMeta('meta[property="og:type"]', 'property', type);
  setMeta('meta[property="og:site_name"]', 'property', siteName);
  setMeta('meta[property="og:locale"]', 'property', 'en_US');
  if (publishedTime) setMeta('meta[property="article:published_time"]', 'property', publishedTime);
  if (type === 'article') setMeta('meta[property="article:author"]', 'property', author);

  // Twitter Card
  setMeta('meta[name="twitter:card"]', 'name', 'summary_large_image');
  setMeta('meta[name="twitter:site"]', 'name', twitterHandle);
  setMeta('meta[name="twitter:creator"]', 'name', twitterHandle);
  setMeta('meta[name="twitter:title"]', 'name', title);
  setMeta('meta[name="twitter:description"]', 'name', description);
  setMeta('meta[name="twitter:image"]', 'name', image);

  // Canonical
  setLink('canonical', url);

  // JSON-LD
  if (jsonLd) setJsonLd(jsonLd);
}

// ─── Page-specific SEO presets ───────────────────────────────────────────────

export const SEO = {
  home: () => applySEO({
    title: 'Mohammed Ayaz | Full-Stack Developer | Founder Engimos | Co-Founder Xovaxy',
    description: 'Mohammed Ayaz is a full-stack & mobile app developer, Founder of Engimos and Co-Founder of Xovaxy. Building modern web apps, AI voice agents, and payment systems.',
    url: 'https://iamayaz.me/',
    keywords: 'Mohammed Ayaz, full stack developer India, React developer, Node.js developer, Supabase, Engimos founder, Xovaxy, portfolio, hire developer',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Mohammed Ayaz',
      url: 'https://iamayaz.me',
      sameAs: [
        'https://github.com/ayaz6460',
        'https://www.linkedin.com/in/notayaz/',
        'https://instagram.com/iam_ayaz.07'
      ],
      jobTitle: 'Full-Stack Developer',
      worksFor: [
        { '@type': 'Organization', name: 'Engimos', url: 'https://enigmos.vercel.app' },
        { '@type': 'Organization', name: 'Xovaxy', url: 'https://xovaxy.in' }
      ],
      description: 'Full-stack & mobile app developer specializing in MERN stack, Supabase, AI integrations, and payment gateways.',
      image: 'https://iamayaz.me/icon.jpeg',
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Computer Science' },
      knowsAbout: ['React', 'Node.js', 'Supabase', 'TypeScript', 'AI Voice Agents', 'Payment Integration']
    }
  }),

  about: () => applySEO({
    title: 'About Mohammed Ayaz | Full-Stack Developer & Founder',
    description: 'Learn about Mohammed Ayaz — a CS student, full-stack developer, Founder of Engimos, and Co-Founder of Xovaxy. Passionate about clean UI, AI automation, and real-world apps.',
    url: 'https://iamayaz.me/about',
    keywords: 'Mohammed Ayaz about, Engimos founder, Xovaxy co-founder, CS student developer, MERN stack developer India',
  }),

  skills: () => applySEO({
    title: 'Skills & Tech Stack | Mohammed Ayaz',
    description: 'Mohammed Ayaz\'s technical skills: React, Node.js, Express, Supabase, PostgreSQL, Payment gateways, Google Sheets API, Vapi.ai voice agents, Git, and more.',
    url: 'https://iamayaz.me/skills',
    keywords: 'Mohammed Ayaz skills, React skills, Node.js developer, Supabase developer, full stack skills, MERN stack',
  }),

  projects: () => applySEO({
    title: 'Projects Portfolio | Mohammed Ayaz',
    description: 'Explore Mohammed Ayaz\'s portfolio projects: AI Absence Notifier, College Fee Payment System, QRollCall attendance tracker, UniClash social platform, and more.',
    url: 'https://iamayaz.me/projects',
    keywords: 'Mohammed Ayaz projects, full stack projects, AI voice agent project, fee payment system, React projects portfolio, UniClash, QRollCall',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Projects – Mohammed Ayaz',
      description: 'Portfolio of full-stack, mobile, and AI projects by Mohammed Ayaz.',
      url: 'https://iamayaz.me/projects',
      author: { '@type': 'Person', name: 'Mohammed Ayaz', url: 'https://iamayaz.me' }
    }
  }),

  blog: () => applySEO({
    title: 'Blog | Dev Articles & Tutorials by Mohammed Ayaz',
    description: 'Read developer articles, tutorials, and case studies by Mohammed Ayaz on full-stack development, AI integration, React, Node.js, Supabase, and systems architecture.',
    url: 'https://iamayaz.me/blog',
    keywords: 'Mohammed Ayaz blog, developer articles, React tutorial, Node.js tutorial, Supabase guide, full stack development blog, AI voice agent articles',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Mohammed Ayaz Dev Blog',
      url: 'https://iamayaz.me/blog',
      description: 'Developer articles and tutorials by Mohammed Ayaz',
      author: { '@type': 'Person', name: 'Mohammed Ayaz', url: 'https://iamayaz.me' },
      publisher: {
        '@type': 'Person',
        name: 'Mohammed Ayaz',
        logo: { '@type': 'ImageObject', url: 'https://iamayaz.me/icon.jpeg' }
      }
    }
  }),

  contact: () => applySEO({
    title: 'Contact Mohammed Ayaz | Hire a Full-Stack Developer',
    description: 'Get in touch with Mohammed Ayaz for web development projects, collaborations, or freelance work. Available for full-stack development, AI integration, and payment systems.',
    url: 'https://iamayaz.me/contact',
    keywords: 'contact Mohammed Ayaz, hire full stack developer India, freelance developer contact, web development inquiry',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact – Mohammed Ayaz',
      url: 'https://iamayaz.me/contact',
      mainEntity: {
        '@type': 'Person',
        name: 'Mohammed Ayaz',
        email: 'contact@iamayaz.me',
        url: 'https://iamayaz.me'
      }
    }
  }),

  blogPost: (post: { title: string; summary?: string | null; slug: string; image?: string | null; created_at: string }) => {
    const url = `https://iamayaz.me/blog/${post.slug}`;
    const image = post.image || 'https://iamayaz.me/icon.jpeg';
    const description = post.summary || `Read "${post.title}" by Mohammed Ayaz on full-stack development, AI, and modern web technologies.`;
    applySEO({
      title: `${post.title} | Mohammed Ayaz Blog`,
      description,
      url,
      image,
      type: 'article',
      publishedTime: post.created_at,
      author: 'Mohammed Ayaz',
      keywords: `${post.title}, Mohammed Ayaz blog, developer articles, full stack tutorial`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description,
        url,
        image,
        datePublished: post.created_at,
        dateModified: post.created_at,
        author: {
          '@type': 'Person',
          name: 'Mohammed Ayaz',
          url: 'https://iamayaz.me'
        },
        publisher: {
          '@type': 'Person',
          name: 'Mohammed Ayaz',
          logo: { '@type': 'ImageObject', url: 'https://iamayaz.me/icon.jpeg' }
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url }
      }
    });
  },

  blogSubdomain: () => applySEO({
    title: 'Blog | Dev Articles by Mohammed Ayaz',
    description: 'Read developer articles, tutorials, and case studies by Mohammed Ayaz on full-stack development, AI integration, React, Node.js, and Supabase.',
    url: 'https://blog.iamayaz.me/',
    keywords: 'Mohammed Ayaz blog, developer articles, React tutorial, Node.js, Supabase, full stack blog',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Mohammed Ayaz Dev Blog',
      url: 'https://blog.iamayaz.me',
      author: { '@type': 'Person', name: 'Mohammed Ayaz', url: 'https://iamayaz.me' }
    }
  }),

  blogSubdomainPost: (post: { title: string; summary?: string | null; slug: string; image?: string | null; created_at: string }) => {
    const url = `https://blog.iamayaz.me/${post.slug}`;
    const image = post.image || 'https://iamayaz.me/icon.jpeg';
    const description = post.summary || `Read "${post.title}" by Mohammed Ayaz.`;
    applySEO({
      title: `${post.title} | Mohammed Ayaz Blog`,
      description,
      url,
      image,
      type: 'article',
      publishedTime: post.created_at,
      author: 'Mohammed Ayaz',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description,
        url,
        image,
        datePublished: post.created_at,
        author: { '@type': 'Person', name: 'Mohammed Ayaz', url: 'https://iamayaz.me' },
        publisher: { '@type': 'Person', name: 'Mohammed Ayaz' },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url }
      }
    });
  }
};
