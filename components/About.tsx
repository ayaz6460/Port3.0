import { Reveal } from './Motion';
import { ArrowRight } from 'lucide-react';
import { useSite } from './Site';

export default function About() {
  const copy = useSite();
  return (
    <section id="about" className="wrap chapter">
      <h2 className="headline">
        <Reveal>
          {copy.about_badge}
          <span className="period">.</span>
        </Reveal>
      </h2>
      <div className="bio">
        <figure>
          <img width="1080" height="1080" loading="lazy" src="/icon.jpeg" alt="Mohammed Ayaz" />
          <figcaption>Mohammed Ayaz</figcaption>
        </figure>
        <div>
          <h3>{copy.about_heading}</h3>
          <p>{copy.about_p1}</p>
          <p>{copy.about_quote}</p>
          <p>{copy.about_p2}</p>
          <p>{copy.about_p3}</p>
          <a href="#skills" className="line-link">
            Explore my skills <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
