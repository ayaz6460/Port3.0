import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, X } from 'lucide-react';
import { getProjects } from '../lib/supabase';
import { SEO } from '../lib/useSEO';
import type { Project } from '../types';
import { Reveal } from './Motion';
import { Star } from './Site';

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

export default function Projects({ featured = false }: { featured?: boolean }) {
  const [list, setList] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  useEffect(() => {
    if (!featured) SEO.projects();
    getProjects(featured).then(setList);
  }, [featured]);

  return (
    <section id="work" className={'wrap page ' + (featured ? 'selected' : 'archive')}>
      {featured ? (
        <div className="section-head">
          <h2 className="section-title">
            <Reveal>
              Selected work<span className="period">.</span>
            </Reveal>
          </h2>
          <Link className="line-link" to="/projects">
            All projects <ArrowUpRight size={18} />
          </Link>
        </div>
      ) : (
        <>
          <Star />
          <h1 className="headline">
            All projects<span className="period">.</span>
          </h1>
        </>
      )}
      <div className={featured ? 'project-grid' : 'project-list'}>
        {(featured ? list.slice(0, 4) : list).map((p, i) => (
          <button className="project" key={p.id} onClick={() => setSelected(p)}>
            {featured ? (
              <Artwork project={p} />
            ) : (
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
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
        ))}
      </div>
      {featured && (
        <Link className="pill all-work" to="/projects">
          View all projects <ArrowRight size={18} />
        </Link>
      )}
      {selected && <Details project={selected} close={() => setSelected(null)} />}
    </section>
  );
}
