import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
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
