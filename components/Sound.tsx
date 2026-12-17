import { useEffect, useRef, useState } from 'react';

function createScore() {
  const audio = new AudioContext();
  const volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(audio.destination);
  // Closely spaced tones create a slow beat underneath an open fifth.
  for (const [i, frequency] of [55, 55.16, 82.41, 110, 164.81, 220.24, 329.63].entries()) {
    const tone = audio.createOscillator();
    tone.frequency.value = frequency;
    const gain = audio.createGain();
    gain.gain.value = 0.1 / (1 + i * 0.65);
    const wave = audio.createOscillator();
    wave.frequency.value = 0.04 + i * 0.009;
    const depth = audio.createGain();
    depth.gain.value = gain.gain.value * 0.8;
    wave.connect(depth).connect(gain.gain);
    tone.connect(gain).connect(volume);
    wave.start();
    tone.start();
  }
  return { audio, volume };
}

export default function Sound() {
  const score = useRef<ReturnType<typeof createScore> | null>(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const header = document.querySelector('.masthead')!;
    const observer = new IntersectionObserver(([entry]) => setPinned(!entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const [playing, setPlaying] = useState(false);
  useEffect(
    () => () => {
      void score.current?.audio.close();
      score.current = null;
    },
    [],
  );
  useEffect(() => {
    if (!score.current) return;
    const { audio, volume } = score.current;
    volume.gain.setTargetAtTime(playing ? 0.68 : 0, audio.currentTime, playing ? 0.55 : 0.08);
    const fade = playing ? undefined : window.setTimeout(() => void audio.suspend(), 550);
    const visibility = () => {
      if (document.hidden) void audio.suspend();
      else if (playing) void audio.resume();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      clearTimeout(fade);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [playing]);
  function toggle() {
    if (!playing) {
      score.current ??= createScore();
      void score.current.audio.resume();
    }
    setPlaying(!playing);
  }
  return (
    <button
      type="button"
      aria-pressed={playing}
      aria-label="Ambient sound"
      className={pinned && playing ? 'sound mono pinned' : 'sound mono'}
      onClick={toggle}
    >
      <span aria-hidden="true">
        {[6, 14, 21, 11, 17, 7, 13].map((h, i) => (
          <i key={i} style={{ height: h, animationDelay: -0.12 * i + 's' }} />
        ))}
      </span>
      <span>Sound {playing ? 'on' : 'off'}</span>
    </button>
  );
}
