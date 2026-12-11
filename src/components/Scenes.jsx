import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/motion.js';

/*
  One signature scene per section, shown in the page-head band.
  Each plays once on load and then answers the pointer.
    Crafts   -> CandleShelf: candles pour, wicks light, flames bend away from the pointer
    Clothes  -> WashingLine: garments drop onto a line and swing in the breeze you make
    Software -> PunchCards:  Jacquard cards are punched as the code beside them is typed
*/

/* =========================================================
   Crafts: the candle shelf
   ========================================================= */
const SHELF_Y = 236;
const CANDLES = [
  { x: 40, w: 62, h: 128, kind: 'pillar', body: '#fff4ea', drip: '#f6dccb' },
  { x: 128, w: 16, h: 170, kind: 'taper', body: '#ec8365', drip: '#e2735a' },
  { x: 154, w: 16, h: 150, kind: 'taper', body: '#ffffff', drip: '#eef2ff' },
  { x: 204, w: 92, h: 96, kind: 'jar', body: '#f6b8a6', drip: '#ec8365' },
  { x: 324, w: 70, h: 84, kind: 'pillar', body: '#ec8365', drip: '#e2735a' },
  { x: 414, w: 44, h: 56, kind: 'pillar', body: '#fff4ea', drip: '#f6dccb' },
];

function wickTop(c) {
  // The jar's wax sits at 70% of the glass.
  const top = SHELF_Y - (c.kind === 'jar' ? c.h * 0.7 : c.h);
  return { x: c.x + c.w / 2, y: top - 6 };
}

export function CandleShelf() {
  const ref = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;
    const band = svg.closest('.page-head') || svg;
    const flames = [...svg.querySelectorAll('.flame-body')];
    let frame = 0;
    let last = null;

    const apply = () => {
      frame = 0;
      flames.forEach((el) => {
        if (!last) {
          el.style.setProperty('--lean', '0deg');
          el.style.setProperty('--gutter', '1');
          return;
        }
        const r = el.getBoundingClientRect();
        const fx = r.left + r.width / 2;
        const fy = r.bottom;
        const dx = fx - last.x;
        const d = Math.hypot(dx, fy - last.y);
        const push = Math.exp(-((d / 150) ** 2));
        // Lean away from the pointer, as if it were a breath.
        el.style.setProperty('--lean', `${(-Math.sign(dx) * 30 * push).toFixed(2)}deg`);
        el.style.setProperty('--gutter', (1 - 0.45 * Math.exp(-((d / 55) ** 2))).toFixed(3));
      });
    };
    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      last = null;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    band.addEventListener('pointermove', onMove);
    band.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      band.removeEventListener('pointermove', onMove);
      band.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <svg ref={ref} className="scene candles" viewBox="0 0 480 260" role="presentation">
      <defs>
        <radialGradient id="candle-glow">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="flame-fill" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff9a4d" />
          <stop offset="0.55" stopColor="#f2c230" />
          <stop offset="1" stopColor="#ffe9a6" />
        </linearGradient>
      </defs>

      {CANDLES.map((c, i) => {
        const top = SHELF_Y - c.h;
        const wick = wickTop(c);
        return (
          <g key={i} className="candle" style={{ '--i': i }}>
            <g className="candle-body">
              {c.kind === 'jar' ? (
                <>
                  <rect x={c.x + 4} y={SHELF_Y - c.h * 0.7} width={c.w - 8} height={c.h * 0.7 - 4} rx="6" fill={c.body} />
                  <rect x={c.x} y={top} width={c.w} height={c.h} rx="12" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.65)" strokeWidth="2" />
                  <rect x={c.x + 10} y={top + 10} width="6" height={c.h - 26} rx="3" fill="rgba(255,255,255,0.35)" />
                </>
              ) : (
                <>
                  <rect x={c.x} y={top} width={c.w} height={c.h} rx={c.kind === 'taper' ? 5 : 8} fill={c.body} />
                  {/* Wax that ran down the side */}
                  <path
                    d={`M${c.x} ${top + 6} q${c.w * 0.18} 0 ${c.w * 0.22} ${c.h * 0.16} q2 8 -${c.w * 0.04} 8 q-${c.w * 0.12} 0 -${c.w * 0.18} -${c.h * 0.08} Z`}
                    fill={c.drip}
                  />
                  <rect x={c.x} y={top} width={c.w} height="5" rx="2.5" fill={c.drip} />
                </>
              )}
            </g>
            <line x1={wick.x} y1={wick.y + 6} x2={wick.x} y2={wick.y} stroke="#141b3d" strokeWidth="2" strokeLinecap="round" />
            <g className="flame" transform={`translate(${wick.x} ${wick.y})`}>
              <circle className="flame-glow" r={c.kind === 'taper' ? 20 : 30} cy="-14" fill="url(#candle-glow)" />
              <g className="flame-body">
                <g className="flame-flicker" style={{ '--flicker': `${1.6 + (i % 3) * 0.37}s` }}>
                  <path
                    d={c.kind === 'taper' ? 'M0 0 C-7 -5 -6 -16 0 -27 C6 -16 7 -5 0 0Z' : 'M0 0 C-9 -6 -8 -20 0 -34 C8 -20 9 -6 0 0Z'}
                    fill="url(#flame-fill)"
                  />
                  <path d="M0 -2 C-3.5 -6 -3.5 -12 0 -17 C3.5 -12 3.5 -6 0 -2Z" fill="#fff8e1" />
                </g>
              </g>
            </g>
          </g>
        );
      })}
      <rect className="shelf" x="10" y={SHELF_Y} width="460" height="10" rx="5" />
      <rect className="shelf-shadow" x="22" y={SHELF_Y + 10} width="436" height="6" rx="3" />
    </svg>
  );
}

/* =========================================================
   Clothes: the washing line
   ========================================================= */
const LINE = { x0: 0, y0: 36, cx: 260, cy: 116, x1: 520 };
const lineAt = (t) => ({
  x: LINE.x1 * t,
  y: (1 - t) ** 2 * LINE.y0 + 2 * (1 - t) * t * LINE.cy + t * t * LINE.y0,
});

function Peg({ x }) {
  return (
    <g className="peg">
      <rect x={x - 3} y={-9} width="6" height="17" rx="2" fill="#f1dcb5" />
      <line x1={x} y1={-7} x2={x} y2={6} stroke="#c9ab78" strokeWidth="1" />
    </g>
  );
}

// Garments are drawn hanging from (0, 0), the point where they meet the line.
function AranJumper() {
  const cable = (x) => {
    let d = `M${x - 4} 16`;
    for (let y = 16; y < 92; y += 12) d += ` q8 6 0 12`;
    let e = `M${x + 4} 16`;
    for (let y = 16; y < 92; y += 12) e += ` q-8 6 0 12`;
    return (
      <g key={x}>
        <path d={d} fill="none" stroke="#cbbff7" strokeWidth="2.5" strokeLinecap="round" />
        <path d={e} fill="none" stroke="#b9a8f4" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    );
  };
  return (
    <>
      <path d="M-40 0 L-16 0 Q0 12 16 0 L40 0 L60 92 L43 97 L40 34 L40 112 L-40 112 L-40 34 L-43 97 L-60 92 Z" fill="#f4f0ff" />
      <path d="M-16 0 Q0 12 16 0" fill="none" stroke="#cbbff7" strokeWidth="3" />
      {[-22, 0, 22].map(cable)}
      <rect x="-40" y="102" width="80" height="10" fill="#e6dffd" />
      {[-30, -20, -10, 0, 10, 20, 30].map((x) => (
        <line key={x} x1={x} y1="103" x2={x} y2="111" stroke="#cbbff7" strokeWidth="1.5" />
      ))}
      <Peg x={-32} />
      <Peg x={32} />
    </>
  );
}

function PrintedTee() {
  return (
    <>
      <path d="M-30 0 L-12 0 Q0 10 12 0 L30 0 L50 14 L40 30 L30 24 L30 94 L-30 94 L-30 24 L-40 30 L-50 14 Z" fill="#ec8365" />
      <path d="M-12 0 Q0 10 12 0" fill="none" stroke="#e2735a" strokeWidth="3" />
      {/* The studio's mark, screen-printed on the chest */}
      <rect x="-13" y="34" width="15" height="15" rx="4.5" fill="#ffffff" />
      <rect x="-4" y="43" width="15" height="15" rx="4.5" fill="#141b3d" />
      <Peg x={-24} />
      <Peg x={24} />
    </>
  );
}

function StripedScarf() {
  const stripes = [18, 46, 74, 102];
  return (
    <>
      <rect x="-4" y="0" width="24" height="112" rx="3" fill="#5a3ad6" />
      <rect x="-14" y="0" width="24" height="134" rx="3" fill="#7c5cf0" />
      {stripes.map((y) => (
        <rect key={y} x="-14" y={y} width="24" height="7" fill="#f4f0ff" />
      ))}
      {[-11, -6, -1, 4, 8].map((x) => (
        <line key={x} x1={x} y1="134" x2={x} y2="146" stroke="#7c5cf0" strokeWidth="2" strokeLinecap="round" />
      ))}
      <Peg x={0} />
    </>
  );
}

function BobbleHat() {
  return (
    <>
      <rect x="-26" y="0" width="52" height="14" rx="3" fill="#2a3466" />
      {[-18, -10, -2, 6, 14].map((x) => (
        <line key={x} x1={x + 2} y1="2" x2={x + 2} y2="12" stroke="#47528a" strokeWidth="2" />
      ))}
      <path d="M-25 14 L25 14 Q27 52 0 58 Q-27 52 -25 14 Z" fill="#141b3d" />
      <circle cx="0" cy="64" r="10" fill="#f4f0ff" />
      <Peg x={0} />
    </>
  );
}

const GARMENTS = [
  { t: 0.2, Shape: AranJumper, height: 112 },
  { t: 0.44, Shape: PrintedTee, height: 94 },
  { t: 0.65, Shape: StripedScarf, height: 146 },
  { t: 0.85, Shape: BobbleHat, height: 74 },
];

export function WashingLine() {
  const svgRef = useRef(null);
  const groups = useRef([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const reduced = prefersReducedMotion();
    const anchors = GARMENTS.map((g) => lineAt(g.t));
    const state = GARMENTS.map((_, i) => ({
      drop: reduced ? 0 : -320,
      dropV: 0,
      angle: 0,
      v: 0,
      landed: reduced,
      wait: 200 + i * 230, // each piece is pegged on after the last
    }));
    const place = () => {
      state.forEach((s, i) => {
        const a = anchors[i];
        groups.current[i]?.setAttribute('transform', `translate(${a.x} ${a.y + s.drop}) rotate(${s.angle.toFixed(2)})`);
      });
    };
    place();
    if (reduced) return undefined;

    let frame = 0;
    let lastT = performance.now();
    const started = lastT;
    const step = (now) => {
      frame = 0;
      const dt = Math.min(2, (now - lastT) / 16.7);
      lastT = now;
      let moving = false;
      state.forEach((s, i) => {
        if (now - started < s.wait) {
          moving = true;
          return;
        }
        if (!s.landed || Math.abs(s.drop) > 0.1 || Math.abs(s.dropV) > 0.1) {
          s.dropV += (-s.drop * 0.06 - s.dropV * 0.2) * dt;
          s.drop += s.dropV * dt;
          if (!s.landed && s.drop > -4) {
            s.landed = true;
            s.v += (i % 2 ? -1 : 1) * 2.2; // the swing as it's pegged on
          }
          moving = true;
        }
        // A pendulum: pulled back to hanging straight, slowly losing energy.
        s.v += (-s.angle * 0.018 - s.v * 0.035) * dt;
        s.angle = Math.max(-28, Math.min(28, s.angle + s.v * dt));
        if (Math.abs(s.angle) > 0.02 || Math.abs(s.v) > 0.02) moving = true;
      });
      place();
      if (moving) frame = requestAnimationFrame(step);
    };
    const kick = () => {
      if (!frame) {
        lastT = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);

    // The breeze: pointer movement pushes the garments it passes.
    let prev = null;
    const band = svg.closest('.page-head') || svg;
    const onMove = (e) => {
      const m = svg.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      if (prev) {
        const vx = p.x - prev.x;
        state.forEach((s, i) => {
          const a = anchors[i];
          const dx = Math.abs(p.x - a.x);
          if (dx > 70 || p.y < a.y - 30 || p.y > a.y + GARMENTS[i].height + 30) return;
          s.v += Math.max(-1.6, Math.min(1.6, vx * 0.07)) * (1 - dx / 70);
        });
        kick();
      }
      prev = p;
    };
    const onLeave = () => {
      prev = null;
    };
    if (window.matchMedia('(hover: hover)').matches) {
      band.addEventListener('pointermove', onMove);
      band.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      band.removeEventListener('pointermove', onMove);
      band.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <svg ref={svgRef} className="scene washing-line" viewBox="0 -10 520 250" role="presentation">
      <path d={`M${LINE.x0} ${LINE.y0} Q${LINE.cx} ${LINE.cy} ${LINE.x1} ${LINE.y0}`} className="line-rope" />
      {GARMENTS.map(({ Shape }, i) => (
        <g key={i} ref={(el) => (groups.current[i] = el)}>
          <Shape />
        </g>
      ))}
    </svg>
  );
}

/* =========================================================
   Software: Jacquard punched cards
   ========================================================= */
// Each line of code is one card; the card's holes are punched from its characters.
const PROGRAM = [
  [['kw', 'const '], ['id', 'shop'], ['op', ' = '], ['fn', 'build'], ['op', '('], ['str', "'online shop'"], ['op', ')']],
  [['id', 'shop'], ['op', '.'], ['fn', 'payments'], ['op', '.'], ['fn', 'connect'], ['op', '('], ['str', "'card'"], ['op', ')']],
  [['id', 'shop'], ['op', '.'], ['fn', 'chatbot'], ['op', '.'], ['fn', 'answer'], ['op', '('], ['id', 'customer'], ['op', ')']],
  [['fn', 'rescue'], ['op', '('], ['id', 'stalledMernApp'], ['op', ')']],
  [['fn', 'launch'], ['op', '('], ['id', 'shop'], ['op', ')'], ['cm', '  // live']],
];
const LINES = PROGRAM.map((tokens) => tokens.map((t) => t[1]).join(''));
const HOLES = 26; // two rows of thirteen
const PAUSE = 8; // beats between lines
const STARTS = LINES.reduce((acc, line, i) => [...acc, i ? acc[i - 1] + LINES[i - 1].length + PAUSE : 0], []);
const TOTAL = STARTS[STARTS.length - 1] + LINES[LINES.length - 1].length;

function holePattern(line) {
  return Array.from({ length: HOLES }, (_, j) => (line.charCodeAt(j % line.length) >> (j % 3)) & 1);
}
const PATTERNS = LINES.map(holePattern);

function TypedLine({ tokens, shown }) {
  let left = shown;
  return tokens.map(([kind, text], k) => {
    if (left <= 0) return null;
    const part = text.slice(0, left);
    left -= text.length;
    return (
      <span key={k} className={`tk-${kind}`}>
        {part}
      </span>
    );
  });
}

export function PunchCards() {
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? TOTAL : 0));
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let id;
    const wait = setTimeout(() => {
      id = setInterval(() => {
        setTyped((n) => {
          if (n >= TOTAL) {
            clearInterval(id);
            return n;
          }
          return n + 1;
        });
      }, 34);
    }, 500);
    return () => {
      clearTimeout(wait);
      clearInterval(id);
    };
  }, []);

  const done = typed >= TOTAL;
  return (
    <div className="scene punch" onMouseLeave={() => setActive(null)}>
      <div className="pc-chain">
        {LINES.map((line, i) => {
          const progress = Math.min(1, Math.max(0, (typed - STARTS[i]) / line.length));
          const fed = typed >= STARTS[i];
          return (
            <div
              key={i}
              className={`pc-card${fed ? ' fed' : ''}${active === i ? ' is-active' : ''}`}
              style={{ '--tilt': `${i % 2 ? 1.2 : -1.2}deg` }}
              onMouseEnter={() => setActive(i)}
            >
              {PATTERNS[i].map((bit, j) => (
                <i key={j} className={bit && j < progress * HOLES ? 'punched' : undefined} />
              ))}
            </div>
          );
        })}
      </div>
      <div className="pc-code">
        <div className="pc-bar"><i /><i /><i /> studio.js</div>
        <ol>
          {PROGRAM.map((tokens, i) => {
            const shown = Math.max(0, Math.min(LINES[i].length, typed - STARTS[i]));
            const typing = !done && shown > 0 && shown < LINES[i].length;
            const last = done && i === PROGRAM.length - 1;
            return (
              <li key={i} className={active === i ? 'is-active' : undefined} onMouseEnter={() => setActive(i)}>
                <TypedLine tokens={tokens} shown={shown} />
                {(typing || last) && <span className="caret" />}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
