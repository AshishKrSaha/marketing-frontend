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

        <div className="story-pie" style={{ '--p': progress }} aria-hidden="true" />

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
