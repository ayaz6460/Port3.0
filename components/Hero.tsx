import { ArrowDown, ArrowUpRight, Globe2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Socials, useSite } from './Site';
import Machine from './Machine';
import { SEO } from '../lib/useSEO';

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
function Time() {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="location">
      <Globe2 size={17} /> India <i>/</i> {time} IST
    </span>
  );
}

function titleCase(name: string) {
  return name === name.toUpperCase() ? name.charAt(0) + name.slice(1).toLowerCase() : name;
}

export default function Hero() {
  const copy = useSite();
  useEffect(SEO.home, []);
  return (
    <section className="hero wrap">
      <div className="intro">
        <div className="identity">
          <div className="availability mono">
            <span />
            {copy.availability}
          </div>
          <h1>
            {titleCase(copy.hero_title_first)} <br />
            {titleCase(copy.hero_title_last)}
            <span className="period">.</span>
          </h1>
          <p className="job">{copy.hero_badge}</p>
          <p className="roles">
            Founder of{' '}
            <a href={copy.hero_founder_url} target="_blank" rel="noreferrer">
              {copy.hero_founder_text.split('— ').pop()}
              <ArrowUpRight />
            </a>{' '}
            &amp; co-founder of{' '}
            <a href={copy.hero_cofounder_url} target="_blank" rel="noreferrer">
              {copy.hero_cofounder_text.split('— ').pop()}
              <ArrowUpRight />
            </a>
          </p>
          <div className="actions">
            <a className="pill" href="#work">
              View work <ArrowDown size={18} />
            </a>
            <Socials icons />
          </div>
        </div>
        <Machine />
      </div>
      <div className="hero-base mono">
        <a href="#work">
          <span className="round">
            <ArrowDown size={16} />
          </span>
          Scroll to explore
        </a>
        <Time />
      </div>
    </section>
  );
}
