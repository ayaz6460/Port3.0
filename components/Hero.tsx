import { ArrowDown, ArrowUpRight, Globe2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, Reveal, useScrollEffect, Words } from './Motion';
import { Link } from 'react-router-dom';
import { Star, Socials, useSite } from './Site';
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
  const hero = useRef<HTMLElement>(null);
  const story = useRef<HTMLParagraphElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const update = useCallback(() => {
    const scene = hero.current;
    const text = story.current;
    if (!scene || !text || !rail.current) return;
    const { top, height } = text.getBoundingClientRect();
    const distance = innerHeight * (innerWidth <= 760 ? 0.32 : 0.44);
    const progress = clamp((innerHeight * 0.84 - top) / Math.max(distance, height));
    // On short phones the prompt starts below the fold. Keep it available until the computer pins.
    const prompt = clamp((rail.current.getBoundingClientRect().top + 26) / 54);
    text.style.setProperty('--read', String(progress));
    scene.style.setProperty('--prompt', String(prompt));
    scene.style.setProperty('--hint', String(clamp(1 - scrollY / 140)));
    scene.classList.toggle('past-hint', prompt === 0);
  }, []);
  const reset = useCallback(() => {
    story.current?.style.removeProperty('--read');
    hero.current?.style.removeProperty('--hint');
    hero.current?.style.removeProperty('--prompt');
    hero.current?.classList.remove('past-hint');
  }, []);
  useScrollEffect(update, reset);
  return (
    <section className="hero wrap" ref={hero}>
      <div className="identity">
        <div className="availability mono">
          <span />
          {copy.availability}
        </div>
        <h1>
          <Reveal>{titleCase(copy.hero_title_first)}</Reveal>{' '}
          <Reveal>
            {titleCase(copy.hero_title_last)}
            <span className="period">.</span>
          </Reveal>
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
      <div className="machine-rail" ref={rail}>
        <div className="machine-stage">
          <Machine />
        </div>
      </div>
      <div className="hero-base mono">
        <a href="#intro">
          <span className="round">
            <ArrowDown size={16} />
          </span>
          Scroll to explore
        </a>
        <Time />
      </div>
      <div className="story" id="intro">
        <div className="story-label mono">
          <Star /> What I do
        </div>
        <p ref={story}>
          <Words text={copy.hero_description} />
        </p>
        <Link className="line-link" to="/about">
          More about me <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
