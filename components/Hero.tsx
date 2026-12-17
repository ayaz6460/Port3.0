import { ArrowDownRight, ArrowUpRight, ChevronsDown, Play } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clamp, Words } from './Motion';
import { Socials, useSite } from './Site';
import { SEO } from '../lib/useSEO';
import { ReelPlayer, ScrollReel } from './Reel';
import Mars from './Mars';
import { starfield } from './starfield';

import './launch.css';

function smooth(start: number, stop: number, value: number) {
  const t = clamp((value - start) / (stop - start));
  return t * t * (3 - 2 * t);
}

// The negative space around the MA monogram forms a moving aperture.
// Start inside the left stem, then pull back to the centre of the whole mark.
function useFlight() {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const scene = root.current!;
    const stage = scene.querySelector<HTMLElement>('.launch-frame')!;
    const mask = scene.querySelector<SVGPathElement>('.aperture path')!;
    const controls = scene.querySelector<HTMLElement>('.flight-controls')!;
    const story = scene.querySelector<HTMLElement>('.manifest')!;
    const stars = starfield(scene.querySelector<HTMLCanvasElement>('.stars')!);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      time = 0,
      goal = 0,
      progress = 0;
    let px = 0,
      py = 0,
      x = 0,
      y = 0;
    let width = 0,
      height = 0,
      length = 0;
    const set = (key: string, value: number) => scene.style.setProperty('--' + key, value.toFixed(5));
    function paint() {
      const p = progress;
      const pull = smooth(0.055, 0.47, p);
      const settle = smooth(0.51, 0.83, p);
      const scale = Math.min(width * 0.0106, height * 0.022) * Math.pow(2, -settle);
      const size = scale * Math.pow(Math.max(width, height) / (3.5 * scale), 1 - pull);
      const cx = 8.6 + 22.9 * smooth(0.24, 0.47, p);
      mask.setAttribute(
        'transform',
        'matrix(' +
          [size, 0, 0, size, width / 2 - size * cx, height * (0.5 - settle * 0.46) - size * 17].join(' ') +
          ')',
      );
      const approach = smooth(0, 0.35, p);
      set('approach', approach);
      set('titles', 1 - smooth(0.03, 0.235, p));
      set('chrome', 1 - smooth(0.01, 0.115, p));
      set('flare', smooth(0.36, 0.47, p));
      set('picture', 1 - smooth(0.71, 0.815, p));
      set('stars', smooth(0.46, 0.56, p));
      stars(clamp((p - 0.46) / 0.54), width, height);
      set('look-x', x * (1 - approach));
      set('look-y', y * (1 - approach));
      set('arrive', smooth(0.57, 0.78, p));
      set('read', smooth(0.74, 0.987, p));
      controls.inert = p > 0.11;
    }
    function step(now: number) {
      frame = 0;
      const ease = 1 - Math.exp(-Math.min(now - time, 50) / 65);
      time = now;
      const move = (a: number, b: number) => (Math.abs(b - a) < 0.0001 ? b : a + (b - a) * ease);
      progress = move(progress, goal);
      x = move(x, px);
      y = move(y, py);
      paint();
      if (progress !== goal || x !== px || y !== py) schedule();
    }
    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(step);
    }
    function scroll() {
      if (reduced.matches) return;
      const next = clamp(scrollY / length);
      if (next !== goal) {
        goal = next;
        schedule();
      }
    }
    function measure() {
      cancelAnimationFrame(frame);
      frame = 0;
      width = stage.clientWidth;
      height = stage.clientHeight;
      length = Math.max(1, story.offsetTop);
      if (reduced.matches) {
        scene.removeAttribute('style');
        controls.inert = false;
        return;
      }
      progress = goal = clamp(scrollY / length);
      paint();
    }
    function look(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || goal > 0.35 || reduced.matches) return;
      px = e.clientX / width - 0.5;
      py = e.clientY / height - 0.5;
      schedule();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    measure();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointermove', look);
    reduced.addEventListener('change', measure);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointermove', look);
      reduced.removeEventListener('change', measure);
    };
  }, []);
  return root;
}

export default function Hero() {
  const copy = useSite();
  useEffect(SEO.home, []);
  const ref = useFlight();
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <section className="launch" id="home" ref={ref}>
        <div className="flight">
          <div className="launch-frame">
            <div className="picture">
              <div className="depth">
                <img
                  className="horizon"
                  width="1672"
                  height="941"
                  src="/reel/bay.webp"
                  alt=""
                  fetchPriority="high"
                />
                <img className="palm palm-left" src="/reel/palm.webp" alt="" />
                <img className="palm palm-right" src="/reel/palm.webp" alt="" />
                <div className="billing">
                  <p className="mono">{copy.hero_badge}</p>
                  <h1>
                    <span>
                      <b>{copy.hero_title_first}</b>
                    </span>{' '}
                    <span>
                      <b>{copy.hero_title_last}</b>
                    </span>
                  </h1>
                </div>
                <img
                  className="mascot"
                  width="1122"
                  height="1402"
                  src="/launch/mascot.webp"
                  alt="A fluffy black cat in orange headphones and an Ayaz hoodie waves hello."
                  fetchPriority="high"
                />
              </div>
              <div className="ash" aria-hidden="true">
                {Array.from({ length: 38 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 31.79) % 100) + '%',
                      top: 36 + ((i * 47.3) % 68) + '%',
                      animationDelay: -i * 0.71 + 's',
                      animationDuration: 6 + (i % 7) + 's',
                    }}
                  />
                ))}
              </div>
              <svg className="aperture" width="100%" height="100%" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M-500 -500H500V500H-500Z M0 32 9 2h8l3 15L31 2h8L30 32h-8l5-16-10 13h-2l-3-13-4 16zm32 0L51 2h9l3 30h-8l-.4-5H44l-3 5zm16-12h6.1l-.6-9z"
                />
              </svg>
            </div>
            <canvas className="stars" aria-hidden="true" />
            <div className="flight-controls">
              <button className="play-reel mono" onClick={() => setPlaying(true)} aria-haspopup="dialog">
                <span>
                  <Play fill="currentColor" size={18} />
                </span>
                Play reel
              </button>
              <a href="#intro" className="explore mono" aria-label="Scroll to explore">
                <span>
                  <ChevronsDown size={20} />
                </span>
              </a>
              <a href="#work" className="skip mono">
                View work <ArrowDownRight size={18} />
              </a>
            </div>
          </div>
        </div>
        <div className="manifest" id="intro">
          <Mars />
          <div className="wrap">
            <div className="availability mono">
              <span />
              {copy.availability}
            </div>
            <h2>
              <span>Full-stack</span>{' '}
              <span>
                &amp; mobile<span className="period">.</span>
              </span>
            </h2>
            <p className="statement">
              <Words text={copy.hero_description} />
            </p>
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
              <a href="#about" className="line-link">
                About me <ArrowUpRight size={18} />
              </a>
              <Socials icons />
            </div>
          </div>
        </div>
      </section>
      <ScrollReel />
      {playing && <ReelPlayer onClose={() => setPlaying(false)} />}
    </>
  );
}
