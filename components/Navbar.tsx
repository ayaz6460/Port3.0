import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Sound from './Sound';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { blogDomain, PortfolioLink } from './Site';

const pages = [
  ['Home', '/'],
  ['Work', '/projects'],
  ['About', '/about'],
  ['Skills', '/skills'],
  ['Blog', '/blog'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [location]);

  return (
    <header
      className="masthead wrap"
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
      <PortfolioLink path="/" className="logo">
        <img width="66" height="34" src="/mark.svg" alt="Mohammed Ayaz, home" />
      </PortfolioLink>

      {!blogDomain && location.pathname === '/' && <Sound />}
      <PortfolioLink path="/contact" className="pill talk">
        Let’s talk <ArrowUpRight size={18} />
      </PortfolioLink>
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
        {pages.map(([name, url]) =>
          blogDomain ? (
            name === 'Blog' ? (
              <Link key={name} aria-current="page" to="/">
                {name}
              </Link>
            ) : (
              <PortfolioLink key={name} path={url}>
                {name}
              </PortfolioLink>
            )
          ) : (
            <NavLink key={name} to={url}>
              {name}
            </NavLink>
          ),
        )}
      </nav>
    </header>
  );
}
