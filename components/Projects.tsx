import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, ArrowDown, X } from 'lucide-react';
import { getProjects } from '../lib/supabase';
import type { Project } from '../types';
import { Reveal } from './Motion';

const covers: Record<string, string> = {
  'AI Absence Notifier System': 'voice',
  'College Fee Payment System': 'fees',
  QRollCall: 'roll',
  VigliNode: 'monitor',
};

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const node = event.currentTarget;
  const bounds = node.getBoundingClientRect();
  node.style.setProperty('--y', ((event.clientX - bounds.left) / bounds.width) * 24 - 12 + 'deg');
  node.style.setProperty('--x', 12 - ((event.clientY - bounds.top) / bounds.height) * 24 + 'deg');
}

function Artwork({ project }: { project: Project }) {
  const cover = covers[project.title];
  return (
    <div className={`poster ${cover || 'custom'}`} onPointerMove={tilt}>
      <img alt="" loading="lazy" src={cover ? '/work/' + cover + '.webp' : project.image} />
    </div>
  );
}

function Details({ project, close }: { project: Project; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-labelledby="detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="details">
        <button className="round close" aria-label="Close project" onClick={close}>
          <X size={20} />
        </button>
        {project.image && <Artwork project={project} />}
        <div className="detail-copy">
          <h2 id="detail-title">{project.title}</h2>
          <p>{project.description}</p>
          <div className="tech mono">{project.tech.join(' / ')}</div>
          <div className="project-links">
            {project.liveLink && project.liveLink !== '#' && project.liveLink !== '/projects' && (
              <a href={project.liveLink} className="pill" target="_blank" rel="noreferrer">
                Open project <ArrowUpRight size={17} />
              </a>
            )}
            {project.githubLink && project.githubLink !== '#' && (
              <a href={project.githubLink} className="line-link" target="_blank" rel="noreferrer">
                GitHub <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function Projects() {
  const [list, setList] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  useEffect(() => {
    getProjects().then(setList);
  }, []);
  const featured = list.filter((p) => p.featured && (p.image || covers[p.title])).slice(0, 4);
  const other = list.filter((p) => !featured.includes(p));

  function projectButton(p: Project, index: number, withCover: boolean) {
    return (
      <button className="project" key={p.id} onClick={() => setSelected(p)}>
        {withCover ? (
          <Artwork project={p} />
        ) : (
          <span className="mono">{String(index + 1).padStart(2, '0')}</span>
        )}
        <span className="project-info">
          <strong>
            <Reveal>{p.title}</Reveal>
          </strong>
          <span className="mono">{p.tech.slice(0, 3).join(' / ')}</span>
        </span>
        <span className="round">
          <ArrowUpRight size={21} />
        </span>
      </button>
    );
  }
  return (
    <section id="work" className="wrap chapter selected">
      <div className="section-head">
        <h2 className="section-title">
          <Reveal>
            {featured.length ? 'Selected work' : 'Projects'}
            <span className="period">.</span>
          </Reveal>
        </h2>
        {other.length > 0 && featured.length > 0 && (
          <a className="line-link" href="#more-work">
            More projects <ArrowDown size={18} />
          </a>
        )}
      </div>
      {featured.length > 0 && (
        <div className="project-grid">{featured.map((p, i) => projectButton(p, i, true))}</div>
      )}
      {other.length > 0 && (
        <div className="project-list" id="more-work">
          {featured.length > 0 && <h3 className="mono">More projects</h3>}
          {other.map((p, i) => projectButton(p, i + featured.length, false))}
        </div>
      )}
      {selected && <Details project={selected} close={() => setSelected(null)} />}
    </section>
  );
}
