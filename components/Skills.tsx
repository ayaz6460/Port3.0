import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getSkills } from '../lib/supabase';
import { SEO } from '../lib/useSEO';
import type { SkillCategory } from '../types';
import { Star } from './Site';

export default function Skills() {
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  useEffect(() => {
    SEO.skills();
    getSkills().then(setSkills);
  }, []);
  return (
    <section className="wrap page">
      <Star />
      <h1 className="headline">
        Skills<span className="period">.</span>
      </h1>
      {skills.map(({ title, skills }, i) => (
        <div key={title} className="skill">
          <span className="mono">{String(i + 1).padStart(2, '0')}</span>
          <h2>{title}</h2>
          <ul>
            {skills.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
      <Link className="pill" to="/projects">
        See projects <ArrowRight size={18} />
      </Link>
    </section>
  );
}
