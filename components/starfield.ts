// Project stars through the camera as the monogram recedes. Positions are
// fixed in space so reversing the scroll retraces the same path.
export function starfield(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const stars = Array.from({ length: 480 }, (_, i) => ({
    x: (((i * 0.754877666) % 1) - 0.5) * 1.8,
    y: (((i * 0.569840296) % 1) - 0.5) * 1.8,
    z: 1.1 + ((i * 0.618034) % 1),
    size: 0.8 + (i % 7) * 0.2,
  }));
  return (depth: number, w: number, h: number) => {
    if (!ctx || depth === 0) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff3d5';
    const lens = Math.sqrt(w * h);
    for (const star of stars) {
      const scale = 1 / (star.z - depth);
      const x = w / 2 + star.x * lens * scale;
      const y = h / 2 + star.y * lens * scale;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const size = Math.min(star.size * scale, 2.8);
      ctx.globalAlpha = Math.min(0.8, size * 0.38);
      ctx.fillRect(Math.round(x), Math.round(y), size, size);
    }
  };
}
