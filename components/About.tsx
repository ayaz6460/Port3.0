import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SEO } from '../lib/useSEO';
import { useSite, Star } from './Site';

export default function About() {
  useEffect(SEO.about, []);
  const copy = useSite();
  return (
    <section className="wrap page">
      <Star />
      <h1 className="headline">
        {copy.about_badge}
        <span className="period">.</span>
      </h1>
      <div className="bio">
        <figure>
          <img src="/icon.jpeg" alt="Mohammed Ayaz" />
          <figcaption>Mohammed Ayaz</figcaption>
        </figure>
        <div>
          <h2>{copy.about_heading}</h2>
          <p>{copy.about_p1}</p>
          <p>{copy.about_quote}</p>
          <p>{copy.about_p2}</p>
          <p>{copy.about_p3}</p>
          <Link to="/skills" className="line-link">
            Explore my skills <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
