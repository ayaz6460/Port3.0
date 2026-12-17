import { useEffect, useState } from 'react';
import Sound from './Sound';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { blogDomain } from './Site';

const pages = ['Home', 'Work', 'About', 'Skills', 'Blog'];
function destination(id: string) {
  if (!blogDomain) return '#' + id;
  return id === 'blog' ? '/' : 'https://iamayaz.me/#' + id;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState(blogDomain ? 'blog' : 'home');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (blogDomain) return;
    const sections = Array.from(document.querySelectorAll('main > section[id]'));
    let raf = 0;
    function update() {
      raf = 0;
      let active = 'home';
      for (const item of sections) {
        if (item.getBoundingClientRect().top > innerHeight * 0.33) break;
        active = item.id;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = 'contact';
      setSection(active);
      setScrolled(scrollY > 80);
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return (
    <header
      className={'masthead wrap' + (scrolled ? ' scrolled' : '') + (open ? ' expanded' : '')}
      onClick={(event) => {
        if ((event.target as Element).closest('a')) setOpen(false);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          e.currentTarget.querySelector<HTMLButtonElement>('.menu')?.focus();
        }
      }}
    >
      <a href={destination('home')} className="logo">
        <img width="66" height="34" src="/mark.svg" alt="Mohammed Ayaz, home" />
      </a>
      {!blogDomain && <Sound />}
      <a href={destination('contact')} className="pill talk">
        Let’s talk <ArrowUpRight size={18} />
      </a>
      <button
        className="menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
        {pages.map((name) => {
          const id = name.toLowerCase();
          return (
            <a key={id} aria-current={id === section ? 'location' : undefined} href={destination(id)}>
              {name}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
