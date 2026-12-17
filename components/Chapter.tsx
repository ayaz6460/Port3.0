import { useEffect, useRef, type ReactNode } from 'react';
import { Reveal } from './Motion';
import { blogDomain } from './Site';
import './chapters.css';

const scenes = {
  work: { label: 'Web & mobile projects', portrait: 'work-about', sky: 'landscapes' },
  about: { label: 'Mohammed Ayaz', portrait: 'work-about', sky: 'city' },
  skills: { label: 'Tools & technologies', portrait: 'skills-blog', sky: 'landscapes' },
  blog: { label: 'Developer notes', portrait: 'skills-blog', sky: 'landscapes' },
  contact: { label: 'Get in touch', portrait: 'mascot', sky: 'horizon' },
};

interface ChapterProps {
  id: keyof typeof scenes;
  title: string;
  children: ReactNode;
}

export default function Chapter({ id, title, children }: ChapterProps) {
  const scene = useRef<HTMLElement>(null);
  const { label, portrait, sky } = scenes[id];
  const Heading = blogDomain ? 'h1' : 'h2';

  // Match the camera's resting position to the anchor below the fixed nav.
  // Only an on-screen scene needs to track scroll and pointer input.
  useEffect(() => {
    const node = scene.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const nav = document.querySelector<HTMLElement>('.masthead')!;
    let visible = false,
      frame = 0;
    function paint() {
      frame = 0;
      const top = node.getBoundingClientRect().top;
      const resting = blogDomain ? 0 : nav.offsetHeight;
      const offset = (resting - top) / Math.max(1, innerHeight - resting);
      node.style.setProperty('--travel', String(Math.max(-1, Math.min(1, offset))));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function track(event: PointerEvent) {
      if (event.pointerType === 'mouse')
        node.style.setProperty('--look', String(event.clientX / innerWidth - 0.5));
    }
    function reset() {
      node.style.removeProperty('--look');
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      node.removeEventListener('pointermove', track);
      node.removeEventListener('pointerleave', reset);
    }
    function update() {
      stop();
      reset();
      node.style.removeProperty('--travel');
      if (!visible || reduced.matches) return;
      paint();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      node.addEventListener('pointermove', track);
      node.addEventListener('pointerleave', reset);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { rootMargin: '150px 0px' },
    );
    observer.observe(node);
    reduced.addEventListener('change', update);
    return () => {
      stop();
      observer.disconnect();
      reduced.removeEventListener('change', update);
    };
  }, []);

  return (
    <section className="chapter" id={id} aria-labelledby={id + '-title'}>
      <header className="scene" ref={scene}>
        <div className="scene-sky" aria-hidden="true">
          <img
            alt=""
            loading="lazy"
            decoding="async"
            src={sky === 'horizon' ? '/launch/horizon.webp' : '/chapters/' + sky + '.webp'}
          />
        </div>
        <div className="scene-copy">
          <p className="mono">{label}</p>
          <Heading id={id + '-title'}>
            <Reveal>{title}</Reveal>
          </Heading>
        </div>
        <div className="scene-cat" aria-hidden="true">
          <img
            alt=""
            loading="lazy"
            decoding="async"
            src={portrait === 'mascot' ? '/launch/mascot.webp' : '/chapters/' + portrait + '.webp'}
          />
        </div>
      </header>
      <div className="wrap chapter-body">{children}</div>
    </section>
  );
}
