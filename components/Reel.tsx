import { ArrowDownRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { clamp } from './Motion';
import './reel.css';

const shots = [
  {
    id: 'drive',
    alt: 'The headphone cat drives an orange convertible along the coast at sunset.',
    title: 'After class',
    line: 'Why spend the first few minutes of every class calling out names?',
  },
  {
    id: 'studio',
    alt: 'Back at the keyboard, the cat works on an app above the city lights.',
    title: 'Past midnight',
    line: 'What if students could check in with a single scan of a QR code?',
  },
  {
    id: 'launch',
    alt: 'From a rooftop, the cat watches a rocket climb over the bay.',
    title: 'QRollCall',
    line: 'I built QRollCall to record attendance and notify parents automatically.',
  },
];
const duration = 18;

// A shared timeline in seconds. The next shot wipes across the old one
// before its title comes up. Playing backwards uses the exact same frames.
function timeline(root: HTMLElement) {
  const frames = Array.from(root.querySelectorAll<HTMLElement>('.reel-shot'));
  const meter = root.querySelector<HTMLElement>('.reel-meter');
  return (seconds: number) => {
    const time = (seconds / duration) * shots.length;
    if (meter) meter.style.transform = 'scaleX(' + seconds / duration + ')';
    frames.forEach((frame, i) => {
      const local = time - i;
      const edge = clamp((local + 0.14) / 0.24);
      const visible = local > -0.14 && local < 1.1;
      frame.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const wipe = i === 0 ? 1 : edge * edge * (3 - 2 * edge);
      const enter = i === 0 ? 1 : clamp(local / 0.15);
      const exit = i === shots.length - 1 ? 0 : clamp((local - 0.81) / 0.13);
      frame.style.setProperty('--wipe', String(wipe));
      frame.style.setProperty('--pan', String(clamp((local + 0.14) / 1.24)));
      frame.style.setProperty('--caption', String(enter * (1 - exit)));
    });
  };
}

function Frames({ player = false }: { player?: boolean }) {
  return (
    <>
      {shots.map(({ id, alt, title, line }) => (
        <figure className={'reel-shot shot-' + id} key={id}>
          <picture>
            {id === 'launch' && <source media="(max-aspect-ratio: 1/1)" srcSet="/reel/launch-tall.webp" />}
            <img loading={player ? 'eager' : 'lazy'} src={'/reel/' + id + '.webp'} alt={alt} />
          </picture>
          <figcaption>
            <div className="reel-title">
              <span>{title}</span>
            </div>
            <p>{line}</p>
          </figcaption>
        </figure>
      ))}
    </>
  );
}

export function ScrollReel() {
  const track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = track.current!;
    const stage = node.firstElementChild as HTMLElement;
    const paint = timeline(node);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      previous = -1,
      lastTime = 0;
    function update(now: number) {
      frame = 0;
      if (reduced.matches) {
        if (previous !== -1)
          node.querySelectorAll('figure').forEach((shot) => shot.style.removeProperty('visibility'));
        previous = -1;
        return;
      }
      const distance = node.offsetHeight - stage.offsetHeight;
      if (distance <= 0) return;
      const top = parseFloat(getComputedStyle(stage).top) - node.getBoundingClientRect().top;
      const goal = clamp(top / distance);
      if (goal === previous) return;
      // Ease wheel steps, but snap on load and jumps past the stage.
      const ease = 1 - Math.exp(-Math.min(50, now - lastTime) / 55);
      lastTime = now;
      previous =
        previous < 0 || Math.abs(goal - previous) < 0.0003 || top < -100 || top > distance + 100
          ? goal
          : previous + (goal - previous) * ease;
      paint(previous * duration);
      if (previous !== goal) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    update(performance.now());
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);
  return (
    <div ref={track} className="reel-track" role="region" aria-label="The story of QRollCall">
      <div className="reel-stage">
        <Frames />
        <a className="reel-skip mono" href="#work">
          View work <ArrowDownRight size={16} />
        </a>
        <div className="reel-meter" />
      </div>
    </div>
  );
}

export function ReelPlayer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const time = useRef(0);
  const paint = useRef<(t: number) => void>(null);
  const [state, setState] = useState<'playing' | 'paused' | 'ended'>('playing');

  function move(seconds: number) {
    time.current = seconds;
    paint.current!(seconds);
    seek.current!.value = String(seconds);
    if (seconds === duration) setState('ended');
  }
  function toggle() {
    if (state === 'ended') move(0);
    setState(state === 'playing' ? 'paused' : 'playing');
  }
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    paint.current = timeline(node);
    move(0);
    return () => node.close();
  }, []);
  useLayoutEffect(() => {
    if (state !== 'playing') return;
    let last = performance.now(),
      frame = 0;
    function tick(now: number) {
      move(Math.min(duration, time.current + Math.max(0, Math.min(100, now - last)) / 1000));
      last = now;
      if (time.current < duration) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [state]);
  const Icon = state === 'playing' ? Pause : state === 'paused' ? Play : RotateCcw;
  return (
    <dialog
      className="reel-player"
      ref={dialog}
      aria-label="QRollCall project reel"
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
    >
      <div className="reel-stage">
        <Frames player />
        <button className="reel-close" aria-label="Close reel" onClick={() => dialog.current!.close()}>
          <X />
        </button>
        <div className="reel-bar">
          <button
            onClick={toggle}
            aria-label={
              state === 'playing' ? 'Pause reel' : state === 'paused' ? 'Resume reel' : 'Replay reel'
            }
          >
            <Icon size={20} />
          </button>
          <input
            aria-label="Reel position in seconds"
            ref={seek}
            type="range"
            min={0}
            max={duration}
            step={0.01}
            defaultValue="0"
            onInput={(e) => {
              if (state === 'ended') setState('paused');
              move(e.currentTarget.valueAsNumber);
            }}
          />
          <span className="mono">0:{duration}</span>
        </div>
      </div>
    </dialog>
  );
}
