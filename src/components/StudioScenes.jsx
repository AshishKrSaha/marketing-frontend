import { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Download, Heart, Mic, PhoneOff, Star, ThumbsUp, Video } from 'lucide-react';
import { prefersReducedMotion } from '../lib/motion.js';

/*
  Page-head scenes for the studio's other pages. Each plays once on load,
  then answers the pointer:
    Journal         -> Notebook:  pages turn and their sketches draw themselves; click to turn
    YouTube         -> FilmStrip: a reel of studio clips that slows down when you point at it
    Advertise       -> Broadcast: a phone sends an app out to an audience that reacts
    Room sharing    -> FloorPlan: walls are drawn, housemates walk in, lights come on
    Meetings        -> CallCard:  the studio talks; your side of the call moves with your pointer
    Request design  -> PaintShoe: a sneaker is sketched, then painted; swatches repaint it
*/

const canHover = () => window.matchMedia('(hover: hover)').matches;

// Pointer events from the whole blue band, so a scene reacts before the pointer reaches it.
function useBandPointer(ref, onMove, onLeave) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !canHover()) return undefined;
    const band = el.closest('.page-head') || el;
    band.addEventListener('pointermove', onMove);
    band.addEventListener('pointerleave', onLeave);
    return () => {
      band.removeEventListener('pointermove', onMove);
      band.removeEventListener('pointerleave', onLeave);
    };
    // The handlers only touch refs, so binding them once is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* =========================================================
   Journal: a notebook whose pages turn
   ========================================================= */
const scribble = (x, y, len) => {
  let d = `M${x} ${y}`;
  for (let i = 0; i < len; i += 6) d += ' q1.5 -2.4 3 0 t3 0';
  return d;
};

function Hand({ lines }) {
  return lines.map(([x, y, len], i) => (
    <path key={i} className="ink ink-hand" d={scribble(x, y, len)} pathLength="1" style={{ '--d': `${0.5 + i * 0.12}s` }} />
  ));
}

const PAGES = {
  cover: (
    <>
      <text x="60" y="70" textAnchor="middle" className="nb-title">Studio</text>
      <text x="60" y="86" textAnchor="middle" className="nb-title">journal</text>
      <rect x="49" y="104" width="13" height="13" rx="3.5" className="nb-tile-a" />
      <rect x="57" y="111" width="13" height="13" rx="3.5" className="nb-tile-b" />
    </>
  ),
  candle: (
    <>
      <path className="wash" d="M38 84 h44 v40 q0 8 -8 8 h-28 q-8 0 -8 -8z" fill="#ec8365" />
      <path className="ink" pathLength="1" d="M36 64 h48 v62 q0 10 -10 10 h-28 q-10 0 -10 -10z" />
      <path className="ink" pathLength="1" d="M60 84 v-8" style={{ '--d': '0.3s' }} />
      <path className="ink" pathLength="1" d="M60 74 c-6 -5 -5 -13 0 -21 c5 8 6 16 0 21z" style={{ '--d': '0.45s' }} />
      <Hand lines={[[16, 26, 54], [16, 36, 36], [16, 148, 66]]} />
    </>
  ),
  jumper: (
    <>
      <path className="wash" d="M32 72 h56 v54 h-56z" fill="#7c5cf0" />
      <path className="ink" pathLength="1" d="M32 52 L50 46 Q60 54 70 46 L88 52 L100 102 L90 105 L88 76 L88 128 L32 128 L32 76 L30 105 L20 102 Z" />
      <path className="ink" pathLength="1" d="M48 62 l5 7 l-5 7 l5 7 l-5 7 l5 7 l-5 7 l5 7 l-5 7" style={{ '--d': '0.35s' }} />
      <path className="ink" pathLength="1" d="M72 62 l-5 7 l5 7 l-5 7 l5 7 l-5 7 l5 7 l-5 7 l5 7" style={{ '--d': '0.5s' }} />
      <Hand lines={[[16, 26, 48], [16, 36, 60], [16, 148, 42]]} />
    </>
  ),
  laptop: (
    <>
      <path className="wash" d="M28 58 h64 v40 h-64z" fill="#2f6bf0" />
      <path className="ink" pathLength="1" d="M28 54 h64 q4 0 4 4 v44 h-72 v-44 q0 -4 4 -4z" />
      <path className="ink" pathLength="1" d="M14 102 h92 l-8 9 h-76 z" style={{ '--d': '0.3s' }} />
      <path className="ink" pathLength="1" d="M34 66 h22 M40 74 h30 M40 82 h16 M34 90 h26" style={{ '--d': '0.5s' }} />
      <Hand lines={[[16, 26, 60], [16, 36, 30], [16, 134, 54], [16, 144, 36]]} />
    </>
  ),
  notes: <Hand lines={[[14, 28, 72], [14, 40, 84], [14, 52, 60], [14, 64, 84], [14, 76, 48], [14, 100, 78], [14, 112, 66], [14, 124, 30]]} />,
  end: (
    <>
      <path className="ink" pathLength="1" d="M60 64 l7 15 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2 z" />
      <path className="wash" d="M60 64 l7 15 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2 z" fill="#f2c230" />
      <Hand lines={[[30, 132, 60]]} />
    </>
  ),
};
const LEAVES = [
  { front: 'candle', back: 'notes' },
  { front: 'jumper', back: 'notes' },
  { front: 'laptop', back: 'notes' },
];

function Page({ name, shown, className }) {
  return (
    <div className={`nb-face ${className}${shown ? ' shown' : ''}`}>
      <svg viewBox="0 0 120 160" className="nb-svg">
        {PAGES[name]}
      </svg>
    </div>
  );
}

export function Notebook() {
  const [turned, setTurned] = useState(() => (prefersReducedMotion() ? 2 : 0));
  const bookRef = useRef(null);
  const N = LEAVES.length;

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const timers = [setTimeout(() => setTurned(1), 1500), setTimeout(() => setTurned(2), 2900)];
    return () => timers.forEach(clearTimeout);
  }, []);

  // The top page lifts at the corner as the pointer comes near it.
  const onMove = (e) => {
    const book = bookRef.current;
    if (!book || !canHover()) return;
    const r = book.getBoundingClientRect();
    const rel = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    book.style.setProperty('--peel', Math.max(0, Math.min(1, rel)).toFixed(3));
  };
  const onLeave = () => bookRef.current?.style.setProperty('--peel', '0');

  return (
    <div className="scene notebook" onPointerMove={onMove} onPointerLeave={onLeave} onClick={() => setTurned((t) => (t + 1) % (N + 1))}>
      <div className="nb-book" ref={bookRef}>
        <Page name="cover" className="nb-base nb-left" shown={turned === 0} />
        <Page name="end" className="nb-base nb-right" shown={turned === N} />
        {LEAVES.map((leaf, i) => {
          const isTurned = i < turned;
          return (
            <div
              key={i}
              className={`nb-leaf${isTurned ? ' turned' : ''}${i === turned ? ' top' : ''}`}
              style={{ zIndex: 10 + (isTurned ? i : N - i) }}
            >
              <Page name={leaf.front} className="nb-front" shown={i === turned} />
              <Page name={leaf.back} className="nb-back" shown={i === turned - 1} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
   YouTube: a filmstrip of studio clips
   ========================================================= */
function ClipCandle() {
  return (
    <svg viewBox="0 0 160 90">
      <rect width="160" height="90" fill="#fff1e6" />
      <g transform="rotate(-28 50 30)">
        <path d="M30 16 h32 v26 q0 6 -6 6 h-20 q-6 0 -6 -6z" fill="#ec8365" />
        <path d="M62 22 q9 0 9 9 q0 9 -9 9" stroke="#e2735a" strokeWidth="4" fill="none" />
      </g>
      <path className="clip-pour" d="M62 38 q16 2 24 16" stroke="#f6b8a6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="70" y="48" width="38" height="34" rx="6" fill="rgba(255,255,255,0.7)" stroke="rgba(20,27,61,0.25)" strokeWidth="2" />
      <rect className="clip-wax" x="73" y="62" width="32" height="17" rx="3" fill="#f6b8a6" />
    </svg>
  );
}
function ClipShoe() {
  return (
    <svg viewBox="0 0 160 90">
      <rect width="160" height="90" fill="#fde7df" />
      <path d="M26 66 L28 40 Q30 30 42 29 L62 26 Q72 26 76 33 L86 48 Q92 54 104 55 L126 57 Q140 59 142 68 L142 72 L26 72 Z" fill="#ffffff" />
      <path d="M26 66 L142 66 L142 72 Q142 76 136 76 L30 76 Q26 76 26 72 Z" fill="#141b3d" />
      <circle cx="56" cy="50" r="6" fill="#f2c230" />
      <circle cx="70" cy="56" r="4" fill="#7c5cf0" />
      <circle cx="44" cy="58" r="3.5" fill="#ec8365" />
      <g className="clip-brush">
        <rect x="104" y="10" width="7" height="36" rx="3.5" fill="#141b3d" transform="rotate(32 108 28)" />
        <path d="M92 44 q-6 6 -2 10 q6 -1 9 -7z" fill="#ec8365" />
      </g>
    </svg>
  );
}
function ClipKnit() {
  return (
    <svg viewBox="0 0 160 90">
      <rect width="160" height="90" fill="#eee8ff" />
      <circle cx="46" cy="52" r="20" fill="#7c5cf0" />
      <path d="M30 42 q16 -6 32 8 M28 54 q18 -6 36 6 M34 66 q12 -4 24 2" stroke="#a48cf6" strokeWidth="2.5" fill="none" />
      <g className="clip-needles">
        <line x1="84" y1="18" x2="138" y2="60" stroke="#c9ab78" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="138" y1="18" x2="84" y2="60" stroke="#c9ab78" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <rect x="94" y="50" width="34" height="28" rx="3" fill="#ffffff" />
      <path d="M98 56 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 M98 66 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5" stroke="#cbbff7" strokeWidth="2" fill="none" />
      <path d="M62 50 q14 -4 32 6" stroke="#7c5cf0" strokeWidth="2" fill="none" />
    </svg>
  );
}
function ClipCode() {
  return (
    <svg viewBox="0 0 160 90">
      <rect width="160" height="90" fill="#e6eeff" />
      <rect x="42" y="14" width="76" height="48" rx="5" fill="#141b3d" />
      <path d="M30 64 h100 l-8 9 h-84 z" fill="#2f6bf0" />
      <g className="clip-code" strokeWidth="3.5" strokeLinecap="round">
        <path d="M52 26 h18" stroke="#ff9e87" />
        <path d="M74 26 h22" stroke="#ffffff" />
        <path d="M58 36 h30" stroke="#9cb8ff" />
        <path d="M58 46 h14" stroke="#ffd27a" />
        <path d="M76 46 h20" stroke="#9cb8ff" />
      </g>
    </svg>
  );
}
const CLIPS = [ClipCandle, ClipShoe, ClipKnit, ClipCode];

export function FilmStrip() {
  const sceneRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const track = trackRef.current;
    if (!scene || !track || prefersReducedMotion()) return undefined;
    const SPEED = 0.5;
    let x = 0;
    let v = SPEED;
    let target = SPEED;
    let half = track.scrollWidth / 2;
    let frame = 0;
    let visible = true;
    const step = () => {
      v += (target - v) * 0.06;
      x -= v;
      if (x <= -half) x += half;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      scene.style.setProperty('--played', (-x / half).toFixed(4));
      frame = visible ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
    const ro = new ResizeObserver(() => (half = track.scrollWidth / 2));
    ro.observe(track);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(step);
    });
    io.observe(scene);
    // Pointing at the strip slows it to a stop, so a clip can be looked at.
    const hold = () => (target = 0);
    const go = () => (target = SPEED);
    track.addEventListener('pointerenter', hold);
    track.addEventListener('pointerleave', go);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      track.removeEventListener('pointerenter', hold);
      track.removeEventListener('pointerleave', go);
    };
  }, []);

  return (
    <div className="scene film" ref={sceneRef}>
      <div className="fs-strip">
        <div className="fs-track" ref={trackRef}>
          {[...CLIPS, ...CLIPS].map((Clip, i) => (
            <div className="fs-frame" key={i}>
              <Clip />
            </div>
          ))}
        </div>
      </div>
      <div className="fs-bar">
        <span className="fs-play" />
        <span className="fs-track-line">
          <span className="fs-fill" />
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   Advertise: a phone broadcasting an app to an audience
   ========================================================= */
const REACTIONS = [Heart, Star, ThumbsUp, Download];
const AUDIENCE = Array.from({ length: 8 }, (_, i) => {
  const a = ((i * 45 + 22) * Math.PI) / 180;
  return {
    x: 50 + 43 * Math.cos(a),
    y: 50 + 40 * Math.sin(a),
    c: ['#ec8365', '#f2c230', '#7c5cf0', '#ffffff'][i % 4],
    Icon: REACTIONS[i % 4],
  };
});

export function Broadcast() {
  const ref = useRef(null);
  useBandPointer(
    ref,
    (e) => {
      const el = ref.current;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.setProperty('--ry', `${Math.max(-1, Math.min(1, dx)) * 18}deg`);
      el.style.setProperty('--rx', `${Math.max(-1, Math.min(1, dy)) * -14}deg`);
    },
    () => {
      ref.current.style.setProperty('--ry', '0deg');
      ref.current.style.setProperty('--rx', '0deg');
    },
  );

  return (
    <div className="scene broadcast" ref={ref}>
      <div className="bc-waves">
        <i />
        <i />
        <i />
      </div>
      {AUDIENCE.map(({ x, y, c, Icon }, i) => (
        <div key={i} className="bc-person" style={{ left: `${x}%`, top: `${y}%`, '--c': c, '--i': i }}>
          <span className="bc-head" />
          <span className="bc-react">
            <Icon size={13} strokeWidth={2.5} />
          </span>
        </div>
      ))}
      <div className="bc-phone">
        <span className="bc-notch" />
        <div className="bc-app">
          <span className="bc-icon">
            <i />
            <i />
          </span>
          <span className="bc-lines">
            <i />
            <i />
          </span>
          <span className="bc-get">Get</span>
        </div>
        <div className="bc-shots">
          <i />
          <i />
        </div>
        <span className="bc-stars">
          <Star size={10} />
          <Star size={10} />
          <Star size={10} />
          <Star size={10} />
          <Star size={10} />
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   Room sharing: a floor plan the housemates move into
   ========================================================= */
const seg = (x0, y0, x1, y1) => `M${x0} ${y0} L${x1} ${y1} `;
function hWall(y, x0, x1, gaps) {
  let d = '';
  let x = x0;
  gaps.forEach(([a, b]) => {
    d += seg(x, y, a, y);
    x = b;
  });
  return d + seg(x, y, x1, y);
}
const HALL_Y = 142;
const DOOR = { x: -14, y: HALL_Y };
const WALLS =
  hWall(20, 20, 460, []) +
  seg(460, 20, 460, 260) +
  hWall(260, 20, 460, []) +
  seg(20, 260, 20, 160) +
  seg(20, 125, 20, 20) +
  hWall(125, 20, 460, [[95, 120], [215, 240], [290, 312], [415, 440]]) +
  hWall(160, 20, 460, [[120, 200], [320, 345]]) +
  seg(140, 20, 140, 125) +
  seg(260, 20, 260, 125) +
  seg(340, 20, 340, 125) +
  seg(300, 160, 300, 260);
const SWINGS = [
  [95, 125, 25, -1],
  [215, 125, 25, -1],
  [290, 125, 22, -1],
  [415, 125, 25, -1],
  [320, 160, 25, 1],
];

function Bed({ x, y }) {
  return (
    <g className="fp-furniture">
      <rect x={x} y={y} width="46" height="68" rx="5" />
      <rect x={x + 6} y={y + 5} width="34" height="12" rx="4" className="fp-soft" />
      <path d={`M${x} ${y + 30} h46`} className="fp-line" />
    </g>
  );
}
function Desk({ x, y }) {
  return (
    <g className="fp-furniture">
      <rect x={x} y={y} width="30" height="16" rx="3" />
      <circle cx={x + 15} cy={y + 25} r="6" className="fp-soft" />
    </g>
  );
}

const ROOMS = [
  { x: 20, y: 20, w: 120, h: 105, spot: [108, 80], c: '#ec8365', items: [<Bed key="b" x={30} y={30} />, <Desk key="d" x={102} y={28} />] },
  { x: 140, y: 20, w: 120, h: 105, spot: [228, 80], c: '#f2c230', items: [<Bed key="b" x={150} y={30} />, <Desk key="d" x={222} y={28} />] },
  {
    x: 260,
    y: 20,
    w: 80,
    h: 105,
    items: [
      <rect key="t" className="fp-furniture" x="270" y="28" width="60" height="26" rx="11" />,
      <circle key="s" className="fp-furniture" cx="282" cy="100" r="8" />,
      <ellipse key="w" className="fp-furniture" cx="324" cy="98" rx="8" ry="11" />,
    ],
  },
  { x: 340, y: 20, w: 120, h: 105, spot: [370, 80], c: '#7c5cf0', items: [<Bed key="b" x={404} y={30} />, <Desk key="d" x={350} y={28} />] },
  {
    x: 20,
    y: 160,
    w: 280,
    h: 100,
    items: [
      <rect key="k" className="fp-furniture" x="28" y="168" width="80" height="16" rx="3" />,
      <circle key="h1" className="fp-line" cx="48" cy="176" r="4.5" />,
      <circle key="h2" className="fp-line" cx="64" cy="176" r="4.5" />,
      <rect key="s" className="fp-furniture" x="34" y="228" width="84" height="22" rx="8" />,
      <circle key="tb" className="fp-furniture" cx="220" cy="212" r="20" />,
      ...[
        [220, 182],
        [250, 212],
        [220, 242],
        [190, 212],
      ].map(([cx, cy]) => <circle key={`c${cx}${cy}`} className="fp-soft" cx={cx} cy={cy} r="6" />),
    ],
  },
  { x: 300, y: 160, w: 160, h: 100, spot: [356, 210], c: '#ffffff', items: [<Bed key="b" x={404} y={182} />, <Desk key="d" x={312} y={234} />] },
];
// Housemates move in one after another; shared rooms light up last.
const MOVERS = ROOMS.map((r, i) => i).filter((i) => ROOMS[i].spot);

export function FloorPlan() {
  return (
    <svg className="scene floorplan" viewBox="-24 0 504 280" role="presentation">
      <g className="fp-plan">
        {ROOMS.map((r, i) => {
          const order = MOVERS.indexOf(i);
          const arrive = order >= 0 ? 1.6 + order * 0.55 : 1.6 + MOVERS.length * 0.55;
          return (
            <g key={i} className="fp-room" style={{ '--light': `${arrive + 1.3}s` }}>
              <rect className="fp-floor" x={r.x} y={r.y} width={r.w} height={r.h} />
              <rect className="fp-lamp" x={r.x} y={r.y} width={r.w} height={r.h} />
              {r.items}
              {r.spot && (
                <g
                  className="fp-mover"
                  style={{
                    '--x0': `${DOOR.x - r.spot[0]}px`,
                    '--y0': `${DOOR.y - r.spot[1]}px`,
                    '--x1': `${r.x + r.w / 2 - r.spot[0]}px`,
                    '--y1': `${HALL_Y - r.spot[1]}px`,
                    '--at': `${arrive}s`,
                  }}
                >
                  <g className="fp-token">
                    <circle cx={r.spot[0]} cy={r.spot[1]} r="9" fill={r.c} />
                    <circle cx={r.spot[0]} cy={r.spot[1] - 2} r="3.5" fill="rgba(20,27,61,0.35)" />
                  </g>
                </g>
              )}
            </g>
          );
        })}
        <path className="fp-walls" d={WALLS} pathLength="1" />
        {SWINGS.map(([x, y, w, dir], i) => (
          <path
            key={i}
            className="fp-swing"
            d={`M${x} ${y} L${x} ${y + dir * w} A${w} ${w} 0 0 ${dir < 0 ? 1 : 0} ${x + w} ${y}`}
          />
        ))}
      </g>
    </svg>
  );
}

/* =========================================================
   Meetings: a call in progress
   ========================================================= */
function Wave({ bars = 18 }) {
  return (
    <span className="cl-wave">
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} style={{ '--k': ((i * 7) % 5) / 5, '--d': `${-((i * 0.137) % 0.9).toFixed(2)}s` }} />
      ))}
    </span>
  );
}

export function CallCard() {
  const ref = useRef(null);
  const amp = useRef({ value: 0.12, frame: 0, last: null });

  useBandPointer(
    ref,
    (e) => {
      const s = amp.current;
      if (s.last) {
        const speed = Math.hypot(e.clientX - s.last.x, e.clientY - s.last.y);
        s.value = Math.min(1, s.value + speed * 0.012);
      }
      s.last = { x: e.clientX, y: e.clientY };
      if (!s.frame) {
        const tick = () => {
          s.value += (0.12 - s.value) * 0.05;
          ref.current?.style.setProperty('--amp', s.value.toFixed(3));
          s.frame = s.value > 0.13 ? requestAnimationFrame(tick) : 0;
        };
        s.frame = requestAnimationFrame(tick);
      }
    },
    () => {
      amp.current.last = null;
    },
  );
  useEffect(() => () => cancelAnimationFrame(amp.current.frame), []);

  return (
    <div className="scene meet" ref={ref}>
      <div className="cl-date">
        <span className="cl-date-icon">
          <CalendarCheck size={18} />
        </span>
        <span>
          <b>Thursday</b>
          <small>10:00, video call</small>
        </span>
      </div>
      <div className="cl-window">
        <div className="cl-tiles">
          <div className="cl-tile cl-us">
            <span className="cl-avatar">
              <i />
              <i />
            </span>
            <Wave />
            <span className="cl-name">Loom &amp; Logic</span>
          </div>
          <div className="cl-tile cl-you">
            <span className="cl-avatar cl-avatar-you" />
            <Wave />
            <span className="cl-name">You</span>
          </div>
        </div>
        <div className="cl-controls">
          <span>
            <Mic size={16} />
          </span>
          <span>
            <Video size={16} />
          </span>
          <span className="cl-end">
            <PhoneOff size={16} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   Request a design: a sneaker sketched, then painted
   ========================================================= */
const SOLE = 'M34 150 L34 168 Q34 180 48 180 L316 180 Q340 180 340 160 Q340 152 334 150 Z';
const UPPER = 'M40 150 L44 88 Q46 64 70 60 L112 54 Q132 52 140 64 L164 98 Q176 114 200 116 L282 120 Q326 124 334 150 Z';
const TOE = 'M278 120 Q326 124 334 150 L268 150 Q262 134 278 120 Z';
const HEEL = 'M40 150 L44 88 Q46 70 60 64 L70 150 Z';
const TONGUE = 'M136 60 Q140 36 158 36 Q172 38 172 54 L182 100 L160 92 Z';
const EYELETS = [0, 1, 2, 3, 4].map((k) => [148 + k * 14, 74 + k * 10.5]);
const PAINTS = [
  { a: '#ec8365', b: '#141b3d' },
  { a: '#7c5cf0', b: '#f2c230' },
  { a: '#141b3d', b: '#ec8365' },
  { a: '#f2c230', b: '#ec8365' },
  { a: '#ffffff', b: '#7c5cf0' },
];

export function PaintShoe() {
  const [paint, setPaint] = useState(0);
  const p = PAINTS[paint];

  return (
    <div className="scene paint" style={{ '--paint-a': p.a, '--paint-b': p.b }}>
      <svg viewBox="0 0 360 200" className="ps-shoe">
        <defs>
          <clipPath id="ps-wipe">
            <rect className="ps-wipe" x="0" y="0" width="360" height="200" />
          </clipPath>
        </defs>
        <ellipse className="ps-shadow" cx="188" cy="186" rx="150" ry="7" />
        <g clipPath="url(#ps-wipe)">
          <path d={TONGUE} fill="#ffffff" />
          <path d={UPPER} className="ps-a" />
          <path d={TOE} className="ps-b" />
          <path d={HEEL} className="ps-b" />
          <path d={SOLE} fill="#ffffff" />
          <path d="M36 166 L338 166" stroke="#e6e9f5" strokeWidth="5" />
          <g className="ps-flower">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={112 + 10 * Math.cos((deg * Math.PI) / 180)}
                cy={112 + 10 * Math.sin((deg * Math.PI) / 180)}
                r="7"
                className="ps-b"
              />
            ))}
            <circle cx="112" cy="112" r="6" fill="#f2c230" />
          </g>
        </g>
        <g className="ps-ink">
          {[TONGUE, UPPER, TOE, HEEL, SOLE, 'M70 60 Q102 76 140 64'].map((d, i) => (
            <path key={i} d={d} pathLength="1" style={{ '--d': `${i * 0.12}s` }} />
          ))}
          <path className="ps-stitch" d="M48 144 L330 144" />
          {EYELETS.map(([x, y], i) => (
            <g key={i}>
              <path className="ps-lace" d={`M${x + 6} ${y - 8} L${x - 6} ${y + 8}`} />
              <circle cx={x} cy={y} r="2.6" className="ps-eyelet" />
            </g>
          ))}
        </g>
        <g className="ps-brush-wrap">
          <g transform="translate(300 58) rotate(-35)">
            <rect x="0" y="-4" width="74" height="8" rx="4" fill="#141b3d" />
            <rect x="-14" y="-5" width="15" height="10" rx="2" fill="#cfd6ea" />
            <path d="M-14 -5 Q-34 0 -14 5 Z" className="ps-a ps-bristle" />
          </g>
        </g>
      </svg>
      <div className="ps-swatches">
        {PAINTS.map((s, i) => (
          <button
            type="button"
            tabIndex={-1}
            key={i}
            className={i === paint ? 'on' : undefined}
            style={{ '--a': s.a, '--b': s.b }}
            onMouseEnter={() => setPaint(i)}
            onClick={() => setPaint(i)}
          />
        ))}
      </div>
    </div>
  );
}
