import { useEffect, useState } from 'react';
import { Reveal } from './Motion';
import { getSkills } from '../lib/supabase';
import type { SkillCategory } from '../types';

export default function Skills() {
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  useEffect(() => {
    getSkills().then(setSkills);
  }, []);
  return (
    <section id="skills" className="wrap chapter">
      <h2 className="headline">
        <Reveal>
          Skills<span className="period">.</span>
        </Reveal>
      </h2>
      {skills.map(({ title, skills }, i) => (
        <div key={title} className="skill">
          <span className="mono">{String(i + 1).padStart(2, '0')}</span>
          <h3>
            <Reveal>{title}</Reveal>
          </h3>
          <ul>
            {skills.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
