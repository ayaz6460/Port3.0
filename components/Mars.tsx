import { useEffect, useRef } from 'react';
import { clamp } from './Motion';

// A ray through each point on the canvas intersects a unit sphere.
// The surface rotates under a fixed light so the sun stays over the horizon.
const surface = `
precision highp float;
varying vec2 point;
uniform float angle;
uniform sampler2D terrain;
void main(){
  vec2 p = point * 1.006;
  float r = dot(p,p);
  if (r>1.) discard;
  vec3 n = vec3(p,sqrt(1.-r));
  vec2 uv = vec2(atan(n.z,n.x)/6.283185+angle, .5-asin(n.y)/3.141593);
  vec3 tex = texture2D(terrain,uv).rgb;
  float albedo = dot(tex,vec3(.6,.3,.1));
  vec3 light = normalize(vec3(-.93,.58,-.26));
  float day = max(0., dot(n,light));
  float rim = pow(1.-n.z, 5.);
  float rock = pow(albedo,2.1);
  vec3 lit = vec3(1.9,.55,.19) * rock * pow(day,.76);
  vec3 atmosphere = vec3(1.,.42,.10)*rim*day;
  gl_FragColor = vec4(vec3(.043,.043,.043)+lit+atmosphere,1.);
}`;

function globe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, depth: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    'attribute vec2 pos; varying vec2 point; void main(){point=pos;gl_Position=vec4(pos,0.,1.);}',
  );
  compile(gl.FRAGMENT_SHADER, surface);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const angle = gl.getUniformLocation(program, 'angle');
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const map = new Image();
  let ready = false,
    frame = 0;
  function draw() {
    frame = 0;
    const { top, height } = canvas.getBoundingClientRect();
    if (top > innerHeight || top + height < 0) return;
    const phase = clamp((innerHeight - top) / (innerHeight + height));
    gl!.uniform1f(angle, 0.22 + phase * 0.42);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  function move() {
    if (!frame && ready) frame = requestAnimationFrame(draw);
  }
  map.onload = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, map);
    gl.generateMipmap(gl.TEXTURE_2D);
    ready = true;
    draw();
    canvas.style.opacity = '1';
  };
  map.src = '/launch/mars.jpg';
  window.addEventListener('scroll', move, { passive: true });
  window.addEventListener('resize', move);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', move);
    window.removeEventListener('resize', move);
    map.onload = null;
    gl.deleteProgram(program);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    canvas.style.opacity = '0';
  };
}

export default function Mars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let dispose: (() => void) | undefined;
    let visible = false;
    function update() {
      dispose?.();
      dispose = visible && !reduced.matches ? globe(canvas) : undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { rootMargin: '65% 0px' },
    );
    observer.observe(canvas);
    reduced.addEventListener('change', update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', update);
      dispose?.();
    };
  }, []);
  return (
    <div className="orb" aria-hidden="true">
      <canvas ref={ref} width="1152" height="1152" />
    </div>
  );
}
