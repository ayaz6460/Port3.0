import { useEffect, useRef, useState, type RefObject } from 'react';
import poses from './poses.json';
import { clamp } from './Motion';

const center = 16;
const end = poses.length - 1;
const layers = ['base', 'case', 'board', 'face', 'keyboard'];
const frameUrl = (index: number) => `/machine/${index}.webp`;

// The first view is a regular image. Decode the adjacent camera angles on demand.
function useTurntable(machine: RefObject<HTMLButtonElement | null>) {
  const [frame, setFrame] = useState(center);
  useEffect(() => {
    const node = machine.current!;
    const hero = node.closest('.hero')!;
    const identity = hero.querySelector<HTMLElement>('.identity')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cache = new Map<number, HTMLImageElement>();
    let current = center,
      target = center,
      raf = 0,
      pointer = 0;
    let ready = false,
      opening = 0,
      displayed = 0,
      lastTime = 0;
    function renderParts(value: number) {
      displayed = value;
      node.classList.toggle('separated', value > 0);
      node.style.setProperty('--open', String(value));
    }
    function schedule() {
      if (active && !raf) raf = requestAnimationFrame(step);
    }
    // Keep the screen on the final camera angle until the parts have reassembled.
    function step(time: number) {
      raf = 0;
      if (reduced.matches) return update();
      const elapsed = Math.min(time - lastTime, 34);
      lastTime = time;
      if (ready && current === end && displayed !== opening) {
        const delta = opening - displayed;
        renderParts(Math.abs(delta) < 0.001 ? opening : displayed + delta * (1 - Math.exp(-elapsed / 48)));
        if (displayed !== opening) return schedule();
      }
      if (target === current) return;
      const next = current + Math.sign(target - current);
      if (next !== center && !cache.has(next)) return;
      current = next;
      setFrame(next);
      schedule();
    }
    let loading = false;
    function loadParts() {
      if (loading || ready) return;
      loading = true;
      Promise.all(
        Array.from(node.querySelectorAll<HTMLImageElement>('.part')).map((img) => {
          img.src = img.dataset.src!;
          return img.decode();
        }),
      )
        .then(() => {
          if (!active) return;
          ready = true;
          schedule();
        })
        .catch(() => {
          loading = false;
        });
    }
    function update() {
      if (reduced.matches) {
        current = target = center;
        opening = 0;
        renderParts(0);
        setFrame(center);
        return;
      }
      if (hero.getBoundingClientRect().bottom < 0) return;
      const mobile = innerWidth <= 760;
      const distance = mobile ? identity.offsetHeight : 0;
      const start = mobile ? distance * 0.45 : 0;
      const travel = mobile
        ? distance + innerHeight * 0.26
        : Math.min(innerHeight * 0.9, identity.offsetHeight + innerHeight * 0.38, 920);
      const progress = clamp((scrollY - start) / travel);
      const turn = clamp(progress / 0.36);
      const t = clamp((progress - 0.36) / 0.64);
      opening = t * t * (3 - 2 * t);
      if (scrollY > 4) loadParts();
      target = Math.round((center - pointer * 15) * (1 - turn) + end * turn);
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
            schedule();
          })
          .catch(() => pending.delete(index));
      }
      schedule();
    }
    let active = true;
    const pending = new Set<number>();
    function follow(e: PointerEvent) {
      if (e.pointerType === 'touch' || reduced.matches) return;
      pointer = (e.clientX * 2) / innerWidth - 1;
      update();
    }
    function reset() {
      pointer = 0;
      update();
    }
    update();
    window.addEventListener('resize', update);
    reduced.addEventListener('change', update);
    window.addEventListener('pointermove', follow);
    window.addEventListener('scroll', update);
    document.addEventListener('pointerleave', reset);
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      reduced.removeEventListener('change', update);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('scroll', update);
      document.removeEventListener('pointerleave', reset);
    };
  }, [machine]);
  return frame;
}

const reactions = ['Smiling', 'Heart', 'Hello', 'Winking'];
export default function Machine() {
  const machine = useRef<HTMLButtonElement>(null);
  const frame = useTurntable(machine);
  const angle = frame - center;
  const [face, setFace] = useState(0);
  // Project the live display onto the three corners from the orthographic camera.
  const [[x, y], [right, bottom], [, base]] = poses[frame];
  const matrix = [(right - x) * 50, (bottom - y) * 50, 0, ((base - y) * 1000) / 15, x * 1000, y * 1000];
  return (
    <button
      type="button"
      ref={machine}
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
      {layers.map((name) => (
        <img
          key={name}
          className={'part part-' + name}
          data-src={'/machine/' + name + '.webp'}
          alt=""
          draggable="false"
        />
      ))}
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
