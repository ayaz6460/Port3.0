import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Reveal } from './Motion';
import { blogDomain, PortfolioLink, Socials, Star, useSite } from './Site';

export default function Footer() {
  const copy = useSite();
  return (
    <footer>
      <div className="wrap">
        {blogDomain && (
          <PortfolioLink className="footer-title" path="/#contact">
            <Star />
            <Reveal>{copy.hero_cta_text}</Reveal> <ArrowUpRight />
          </PortfolioLink>
        )}
        <div className="credits">
          <span className="mono">{copy.footer_copy}</span>
          <Socials />
          <a href={blogDomain ? '#top' : '#home'} className="round" aria-label="Back to top">
            <ArrowUp size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
}
