import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { prefersReducedMotion, useInView, useScrollProgress } from '../lib/motion.js';

/* ---------- Infinite marquee ---------- */
export function Marquee({ label, items, speed = 40 }) {
  const [paused, setPaused] = useState(false);
  const row = (hidden) =>
    items.map(({ icon: Icon, text }, i) => (
      <span className="marquee-item" key={`${hidden ? 'b' : 'a'}${i}`} aria-hidden={hidden || undefined}>
        {Icon && <Icon size={22} strokeWidth={1.7} aria-hidden="true" />}
        {text}
      </span>
    ));
  return (
    <div className={`marquee-band${paused ? ' paused' : ''}`}>
      <div className="marquee-head">
        {label && <p className="marquee-label">{label}</p>}
        <button
          type="button"
          className="marquee-toggle"
          aria-pressed={paused}
          aria-label={paused ? 'Play scrolling list' : 'Pause scrolling list'}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={12} fill="currentColor" /> : <Pause size={12} fill="currentColor" />}
        </button>
      </div>
      <div className="marquee">
        <div className="marquee-track" style={{ '--marquee-duration': `${speed}s` }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}

/* ---------- Pinned scroll story ---------- */
/**
 * A tall section whose inner panel stays pinned while you scroll. The headline
 * darkens word by word, a pie fills, and the caption steps through `steps`.
 */
export function ScrollStory({ lines, steps }) {
  const ref = useRef(null);
  const progress = useScrollProgress(ref);
  const reduced = prefersReducedMotion();

  const words = lines.flatMap((line, lineIndex) => line.split(' ').map((word) => ({ word, lineIndex })));
  // Words finish lighting up at 70% so the pie and last step get some room.
  const lit = Math.round(Math.min(1, progress / 0.7) * words.length);
  const step = Math.min(steps.length - 1, Math.floor(progress * steps.length));

  let index = -1;
  return (
    <section ref={ref} className={`story${reduced ? ' story-static' : ''}`} aria-label={lines.join(' ')}>
      <div className="story-sticky">
        <h2 className="story-text">
          {lines.map((line, lineIndex) => (
            <span className="story-line" key={lineIndex}>
              {words
                .filter((w) => w.lineIndex === lineIndex)
                .map((w) => {
                  index += 1;
                  return (
                    <span key={index} className={`story-word${index < lit ? ' lit' : ''}`}>
                      {w.word}{' '}
                    </span>
                  );
                })}
            </span>
          ))}
        </h2>

        <SketchCandle progress={progress} />

        <ol className="story-steps">
          {steps.map((s, i) => (
            <li key={s.title} className={i === step ? 'active' : i < step ? 'done' : ''}>
              <strong>{s.title}</strong>
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- A candle that goes from sketch to lit as progress goes 0 → 1 ---------- */
// Step one draws the pencil outline, step two pours the wax, step three lights it.
function SketchCandle({ progress }) {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const style = {
    '--p1': clamp(progress / 0.33).toFixed(3),
    '--p2': clamp((progress - 0.33) / 0.33).toFixed(3),
    '--p3': clamp((progress - 0.66) / 0.25).toFixed(3),
  };
  return (
    <svg className="sketch-candle" viewBox="0 0 120 150" style={style} aria-hidden="true">
      <defs>
        <radialGradient id="sk-glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sk-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff9a4d" />
          <stop offset="0.55" stopColor="#f2c230" />
          <stop offset="1" stopColor="#ffe9a6" />
        </linearGradient>
      </defs>
      <circle className="sk-glow" cx="60" cy="40" r="36" fill="url(#sk-glow)" />
      <path className="sk-guide" d="M60 8 V146 M14 60 H106 M14 140 H106" />
      <rect className="sk-wax" x="31" y="64" width="58" height="74" rx="10" />
      <g className="sk-label">
        <rect x="28" y="88" width="64" height="24" fill="#fff4ea" />
        <rect x="52" y="94" width="9" height="9" rx="2.6" fill="#2f6bf0" />
        <rect x="57" y="99" width="9" height="9" rx="2.6" fill="#ec8365" />
      </g>
      <path className="sk-ink" pathLength="1" d="M28 48 H92 V124 Q92 140 76 140 H44 Q28 140 28 124 Z M24 48 H96 M60 64 V54" />
      <g className="sk-flame">
        <g className="sk-flame-inner">
          <path d="M60 54 C51 48 52 34 60 20 C68 34 69 48 60 54Z" fill="url(#sk-flame)" />
          <path d="M60 52 C56.5 48 56.5 42 60 37 C63.5 42 63.5 48 60 52Z" fill="#fff8e1" />
        </g>
      </g>
    </svg>
  );
}

/* ---------- Count-up number ---------- */
export function CountUp({ value, duration = 1200, suffix = '' }) {
  const [ref, inView] = useInView({ threshold: 0.6 });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || typeof value !== 'number') return undefined;
    if (prefersReducedMotion()) {
      setShown(value);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      {typeof value === 'number' ? shown : '–'}
      {suffix}
    </span>
  );
}

/* ---------- Words that rise in on page load ---------- */
export function RiseWords({ text, delay = 0.1 }) {
  return text.split(' ').map((word, i) => (
    <span key={i}>
      <span className="rise-word" style={{ '--d': `${delay + i * 0.06}s` }}>
        {word}
      </span>{' '}
    </span>
  ));
}

/* ---------- A running stitch that sews itself across when scrolled into view ---------- */
export function StitchLine() {
  const [ref, inView] = useInView({ threshold: 0.5 });
  const d = 'M4 22 C 90 2, 170 38, 270 18 S 440 4, 536 20';
  return (
    <svg ref={ref} className={`stitch-line${inView ? ' in' : ''}`} viewBox="0 0 560 36" aria-hidden="true">
      <defs>
        <mask id="stitch-reveal" maskUnits="userSpaceOnUse" x="-20" y="-20" width="600" height="80">
          <path className="stitch-mask" d={d} pathLength="1" />
        </mask>
      </defs>
      <path className="stitch" d={d} mask="url(#stitch-reveal)" />
      <g className="needle" transform="translate(536 20) rotate(-20)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#dfe5f7" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="18" cy="0" rx="3" ry="1.2" fill="#141b3d" />
      </g>
    </svg>
  );
}
