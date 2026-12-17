import { useEffect, useState } from 'react';
import poses from './poses.json';

const center = 16;
const frameUrl = (index: number) => `/machine/${index}.webp`;

// The first view is a regular image. Decode the adjacent camera angles on demand.
function useTurntable() {
  const [frame, setFrame] = useState(center);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cache = new Map<number, HTMLImageElement>();
    let current = center,
      target = center,
      raf = 0,
      pointer = 0;
    function step() {
      raf = 0;
      const next = current + Math.sign(target - current);
      if (target === current || (next !== center && !cache.has(next))) return;
      current = next;
      setFrame(next);
      raf = requestAnimationFrame(step);
    }
    function update() {
      if (reduced.matches) {
        current = target = center;
        setFrame(center);
        return;
      }
      if (scrollY > innerHeight) return;
      target = Math.max(
        0,
        Math.min(poses.length - 1, Math.round(center - pointer * 15 + (scrollY / innerHeight) * 24)),
      );
      for (let i = current; i !== target; i += Math.sign(target - i)) {
        const index = i + Math.sign(target - i);
        if (index === center || cache.has(index) || pending.has(index)) continue;
        const image = new Image();
        pending.add(index);
        image.src = frameUrl(index);
        image
          .decode()
          .then(() => {
            pending.delete(index);
            cache.set(index, image);
            if (!raf && active) raf = requestAnimationFrame(step);
          })
          .catch(() => pending.delete(index));
      }
      if (!raf) raf = requestAnimationFrame(step);
    }
    let active = true;
    const pending = new Set<number>();
    function follow(e: PointerEvent) {
      pointer = (e.clientX * 2) / innerWidth - 1;
      update();
    }
    function reset() {
      pointer = 0;
      update();
    }
    reduced.addEventListener('change', update);
    window.addEventListener('pointermove', follow);
    window.addEventListener('scroll', update);
    document.addEventListener('pointerleave', reset);
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      reduced.removeEventListener('change', update);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('scroll', update);
      document.removeEventListener('pointerleave', reset);
    };
  }, []);
  return frame;
}

const reactions = ['Smiling', 'Heart', 'Hello', 'Winking'];
export default function Machine() {
  const frame = useTurntable();
  const angle = frame - center;
  const [face, setFace] = useState(0);
  // Project the live display onto the three corners from the orthographic camera.
  const [[x, y], [right, bottom], [, base]] = poses[frame];
  const matrix = [(right - x) * 50, (bottom - y) * 50, 0, ((base - y) * 1000) / 15, x * 1000, y * 1000];
  return (
    <button
      type="button"
      className="machine"
      onClick={() => setFace((face + 1) % reactions.length)}
      aria-label={`${reactions[face]} retro computer. Change expression`}
    >
      <svg className="ground" viewBox="0 0 1000 1000" aria-hidden="true">
        <ellipse cx="520" cy="778" rx="357" ry="74" opacity=".22" style={{ filter: 'blur(32px)' }} />
        <ellipse cx="520" cy="731" rx="306" ry="56" opacity=".49" style={{ filter: 'blur(18px)' }} />
        <g transform={`rotate(${9 + angle * 0.21} 402 813)`} style={{ filter: 'blur(8px)' }} opacity=".36">
          <rect x={92 - angle * 2.5} y="794" width={510 - angle * 2} height="62" rx="20" />
          <ellipse cx={716 - angle * 3.25} cy={798 - angle * 0.15} rx="72" ry="26" />
        </g>
      </svg>
      <img
        className="machine-view"
        width="960"
        height="960"
        src={frameUrl(frame)}
        alt=""
        fetchPriority="high"
        draggable="false"
      />
      <svg className="display" viewBox="0 0 1000 1000" aria-hidden="true">
        <g transform={`matrix(${matrix.join(' ')})`} fill="currentColor">
          <g key={face} className="pixels">
            {face === 1 ? (
              <path d="M4 4h1V3h4v1h2V3h4v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v-1H8v-1H7v-1H6V9H5V8H4Z" />
            ) : face === 2 ? (
              <path d="M2 4h1.5v3h3V4H8v8H6.5V8.5h-3V12H2zm8 0h4v1.5h-1.25v5H14V12h-4v-1.5h1.25v-5H10zm6 0h1.5v5H16zm0 6.5h1.5V12H16z" />
            ) : (
              <>
                <g className="eyes">
                  <path d="M5.5 2h2v4.5h-2z" />
                  {face === 3 ? <path d="M12 5h4v1.5h-4z" /> : <path d="M12.5 2h2v4.5h-2z" />}
                </g>
                <path d="M3 8h1.5v1.5H6V11h8V9.5h1.5V8H17v2h-1.5v1.5H14v1H6v-1H4.5V10H3Z" />
              </>
            )}
          </g>
        </g>
      </svg>
      <span className="scribble" aria-hidden="true">
        Click me!
        <svg
          viewBox="0 0 83 65"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M74 3C82 34 32 36 39 18 47 0 80 47 7 55M18 45 5 55l15 6" />
        </svg>
      </span>
    </button>
  );
}
