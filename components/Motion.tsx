import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

// Sample once per paint, only while scrolling or resizing. Static content is the fallback.
export function useScrollEffect(effect: () => void, reset: () => void) {
  useLayoutEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    function update() {
      raf = 0;
      if (reduced.matches) reset();
      else effect();
    }
    function schedule() {
      if (!raf && !reduced.matches) raf = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', update);
    };
  }, [effect, reset]);
}

export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    if (!('IntersectionObserver' in window)) return;
    node.classList.add('waiting');
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.replace('waiting', 'revealed');
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <span className="reveal" ref={ref}>
      {children}
    </span>
  );
}

export function Words({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <>
      {words.map((word, i) => (
        <span key={i} style={{ '--position': i / Math.max(words.length - 1, 1) } as CSSProperties}>
          {word}{' '}
        </span>
      ))}
    </>
  );
}
