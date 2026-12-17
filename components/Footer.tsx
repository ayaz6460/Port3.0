import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Reveal } from './Motion';
import { PortfolioLink, Socials, Star, useSite } from './Site';

export default function Footer() {
  const copy = useSite();
  const contact = useLocation().pathname === '/contact';
  return (
    <footer>
      <div className="wrap">
        {!contact && (
          <PortfolioLink className="footer-title" path="/contact">
            <Star />
            <Reveal>{copy.hero_cta_text}</Reveal> <ArrowUpRight />
          </PortfolioLink>
        )}
        <div className="credits">
          <span className="mono">{copy.footer_copy}</span>
          <Socials />
          <button onClick={() => window.scrollTo({ top: 0 })} className="round" aria-label="Back to top">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
