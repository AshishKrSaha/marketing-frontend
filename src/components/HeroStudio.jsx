import { useEffect, useRef, useState } from 'react';
import { Flame, Rocket, Shirt } from 'lucide-react';
import { prefersReducedMotion } from '../lib/motion.js';

/*
  The home hero: the studio table. A candle, a painted sneaker, a yarn ball and a
  stack of knitwear sit in front of a laptop that is building a shop. Everything
  arrives in one sequence on load, then the scene stays alive: the flame flickers,
  a cursor shops on the laptop, and a note cycles through what the studio just made.
  Moving the pointer over the hero shifts the layers in depth.
*/

const NOTES = [
  { Icon: Flame, title: 'Candle poured', sub: 'Ready to ship', color: 'var(--coral)' },
  { Icon: Shirt, title: 'Jumper knitted to size', sub: 'Made to your measurements', color: 'var(--violet)' },
  { Icon: Rocket, title: 'Shop launched', sub: 'Your store is live', color: 'var(--blue)' },
];

function StudioNote() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % NOTES.length);
    }, 3400);
    return () => clearInterval(id);
  }, []);
  const { Icon, title, sub, color } = NOTES[i];
  return (
    <div className="hs-note-wrap">
      <div className="hs-note" key={i}>
        <span className="hs-note-icon" style={{ background: color }}>
          <Icon size={16} />
        </span>
        <span>
          <b>{title}</b>
          <small>{sub}</small>
        </span>
      </div>
    </div>
  );
}

// A painted sneaker drawn at 0.42 scale, sole on the table.
function Sneaker() {
  return (
    <g transform="translate(140 284.4) scale(0.42)">
      <path d="M136 60 Q140 36 158 36 Q172 38 172 54 L182 100 L160 92 Z" fill="#ffffff" />
      <path d="M40 150 L44 88 Q46 64 70 60 L112 54 Q132 52 140 64 L164 98 Q176 114 200 116 L282 120 Q326 124 334 150 Z" fill="#ec8365" />
      <path d="M278 120 Q326 124 334 150 L268 150 Q262 134 278 120 Z" fill="#141b3d" />
      <path d="M40 150 L44 88 Q46 70 60 64 L70 150 Z" fill="#141b3d" />
      <path d="M34 150 L34 168 Q34 180 48 180 L316 180 Q340 180 340 160 Q340 152 334 150 Z" fill="#ffffff" />
      <path d="M36 166 L338 166" stroke="#dfe5f7" strokeWidth="6" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle key={deg} cx={112 + 11 * Math.cos((deg * Math.PI) / 180)} cy={112 + 11 * Math.sin((deg * Math.PI) / 180)} r="8" fill="#fff4ea" />
      ))}
      <circle cx="112" cy="112" r="7" fill="#f2c230" />
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={`M${156 + k * 14} ${70 + k * 10.5} l-12 16`} stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
      ))}
    </g>
  );
}

// A small product card on the laptop's shop page.
function ShopCard({ x, color, i, children }) {
  return (
    <g className="hs-card" style={{ '--i': i }}>
      <rect x={x} y="212" width="58" height="62" rx="6" fill="#ffffff" />
      <rect x={x} y="212" width="58" height="34" rx="6" fill={color} />
      <rect x={x} y="240" width="58" height="6" fill={color} />
      {children}
      <rect x={x + 6} y="252" width="30" height="4" rx="2" fill="#141b3d" opacity="0.75" />
      <rect x={x + 6} y="260" width="18" height="4" rx="2" fill="#141b3d" opacity="0.25" />
      <rect x={x + 38} y="257" width="14" height="10" rx="5" fill="#2f6bf0" />
    </g>
  );
}

export default function HeroStudio({ heroRef }) {
  const ref = useRef(null);

  // Depth: each layer moves with the pointer by its own amount.
  useEffect(() => {
    const scene = ref.current;
    const hero = heroRef?.current;
    if (!scene || !hero || prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;
    let frame = 0;
    let last = null;
    const apply = () => {
      frame = 0;
      const r = hero.getBoundingClientRect();
      const px = last ? (last.x - r.left) / r.width - 0.5 : 0;
      const py = last ? (last.y - r.top) / r.height - 0.5 : 0;
      scene.style.setProperty('--px', px.toFixed(3));
      scene.style.setProperty('--py', py.toFixed(3));
    };
    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      last = null;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, [heroRef]);

  return (
    <div className="hero-studio" ref={ref} aria-hidden="true">
      <svg viewBox="22 24 520 386" className="hs-svg">
        <defs>
          <radialGradient id="hs-glow">
            <stop offset="0" stopColor="#ffd27a" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hs-flame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff9a4d" />
            <stop offset="0.55" stopColor="#f2c230" />
            <stop offset="1" stopColor="#ffe9a6" />
          </linearGradient>
          <linearGradient id="hs-table" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4b82ff" />
            <stop offset="1" stopColor="#2a5fe0" />
          </linearGradient>
        </defs>

        {/* Back layer: a soft disc and a stitched ring turning slowly */}
        <g className="hs-layer hs-back">
          <circle className="hs-disc" cx="290" cy="220" r="196" />
          <circle className="hs-stitch-ring" cx="290" cy="220" r="176" />
        </g>

        {/* Middle layer: the table and the laptop */}
        <g className="hs-layer hs-mid">
          <ellipse cx="282" cy="394" rx="236" ry="12" className="hs-shadow" />
          <g className="hs-table">
            <rect x="30" y="296" width="504" height="72" rx="18" fill="url(#hs-table)" />
            <rect x="30" y="356" width="504" height="26" rx="12" fill="#1c45b8" />
          </g>

          <g className="hs-laptop">
            <rect x="166" y="146" width="228" height="148" rx="14" fill="#141b3d" />
            <rect className="hs-screen" x="175" y="155" width="210" height="130" rx="7" fill="#f6f8ff" />
            {/* The shop being built on screen */}
            <g className="hs-site">
              <rect x="185" y="164" width="8" height="8" rx="2.4" fill="#2f6bf0" />
              <rect x="189" y="168" width="8" height="8" rx="2.4" fill="#ec8365" />
              <rect x="204" y="167" width="20" height="4" rx="2" fill="#141b3d" opacity="0.3" />
              <rect x="230" y="167" width="20" height="4" rx="2" fill="#141b3d" opacity="0.3" />
              <path d="M360 163 h12 l-1.5 10 h-9 z" fill="none" stroke="#141b3d" strokeWidth="1.6" strokeLinejoin="round" />
              <g className="hs-badge">
                <circle cx="374" cy="163" r="5" fill="#ec8365" />
                <text x="374" y="165.4" textAnchor="middle" className="hs-badge-text">1</text>
              </g>
              <rect className="hs-line" x="185" y="186" width="96" height="7" rx="3.5" fill="#141b3d" />
              <rect className="hs-line" x="185" y="198" width="64" height="5" rx="2.5" fill="#141b3d" opacity="0.3" style={{ '--i': 1 }} />
            </g>
            <ShopCard x={186} color="#fde2d8" i={0}>
              <rect x="208" y="222" width="14" height="18" rx="3" fill="#ec8365" />
              <path d="M215 221 c-3 -3 -2 -7 0 -10 c2 3 3 7 0 10z" fill="#f2c230" />
            </ShopCard>
            <ShopCard x={250} color="#ebe5ff" i={1}>
              <path d="M268 222 L274 220 Q279 224 284 220 L290 222 L293 234 L289 235 L288 228 L288 242 L270 242 L270 228 L269 235 L265 234 Z" fill="#7c5cf0" />
            </ShopCard>
            <ShopCard x={314} color="#fff1cc" i={2}>
              <path d="M330 238 L331 228 Q332 224 337 224 L343 223 Q347 223 348 226 L351 231 Q353 233 357 233 L362 234 Q366 235 366 238 Z" fill="#ec8365" />
              <rect x="330" y="238" width="36" height="4" rx="2" fill="#141b3d" />
            </ShopCard>
            {/* A shopper's cursor adds the jumper to the basket, over and over */}
            <g className="hs-cursor">
              <circle className="hs-click" cx="0" cy="0" r="9" />
              <path d="M0 0 L0 15 L4 11 L7 18 L10 17 L7 10 L12 10 Z" fill="#141b3d" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
            <path d="M150 294 h260 l-10 10 h-240 z" fill="#d6def5" />
            <rect x="262" y="294" width="36" height="4" rx="2" fill="#b9c5ea" />
          </g>
        </g>

        {/* Front layer: what the workshop made */}
        <g className="hs-layer hs-front">
          <g className="hs-obj hs-candle" style={{ '--i': 0 }}>
            <rect x="72" y="284" width="64" height="78" rx="12" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.75)" strokeWidth="2.5" />
            <rect x="78" y="306" width="52" height="50" rx="7" fill="#f6b8a6" />
            <rect x="72" y="324" width="64" height="18" fill="#fff4ea" />
            <rect x="97" y="328" width="7" height="7" rx="2" fill="#2f6bf0" />
            <rect x="101" y="331" width="7" height="7" rx="2" fill="#ec8365" />
            <rect x="80" y="292" width="6" height="58" rx="3" fill="rgba(255,255,255,0.4)" />
            <line x1="104" y1="306" x2="104" y2="299" stroke="#141b3d" strokeWidth="2" strokeLinecap="round" />
            <g transform="translate(104 300)">
              <circle className="hs-glow" r="34" cy="-14" fill="url(#hs-glow)" />
              <g className="hs-flame">
                <g className="hs-flicker">
                  <path d="M0 0 C-9 -6 -8 -20 0 -34 C8 -20 9 -6 0 0Z" fill="url(#hs-flame)" />
                  <path d="M0 -2 C-3.5 -6 -3.5 -12 0 -17 C3.5 -12 3.5 -6 0 -2Z" fill="#fff8e1" />
                </g>
              </g>
            </g>
          </g>

          <g className="hs-obj" style={{ '--i': 1 }}>
            <Sneaker />
          </g>

          <g className="hs-obj" style={{ '--i': 2 }}>
            <path
              className="hs-thread"
              d="M352 350 C 330 366, 300 352, 296 340 C 292 328, 312 326, 308 340 C 304 352, 270 360, 250 362"
              pathLength="1"
            />
            <g className="hs-yarn">
              <circle cx="380" cy="334" r="27" fill="#f2c230" />
              <path d="M358 322 q22 -10 44 6 M356 336 q24 -10 50 4 M360 350 q18 -6 38 2 M372 308 q-12 24 2 52" stroke="#d9a400" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </g>
            <line x1="366" y1="300" x2="394" y2="352" stroke="#c9ab78" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="398" y1="298" x2="374" y2="354" stroke="#c9ab78" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="366" cy="300" r="3.5" fill="#ec8365" />
            <circle cx="398" cy="298" r="3.5" fill="#7c5cf0" />
          </g>

          {/* Folded knitwear, dropped onto the pile one by one */}
          <g className="hs-obj hs-fold" style={{ '--i': 3 }}>
            <rect x="418" y="336" width="100" height="26" rx="7" fill="#7c5cf0" />
            <path d="M424 356 h88" stroke="#5a3ad6" strokeWidth="2" />
          </g>
          <g className="hs-obj hs-fold" style={{ '--i': 4 }}>
            <rect x="424" y="310" width="90" height="26" rx="7" fill="#f4f0ff" />
            {[440, 456, 472, 488].map((x) => (
              <path key={x} d={`M${x} 314 l4 4 l-4 4 l4 4 l-4 4 l4 4`} stroke="#cbbff7" strokeWidth="2" fill="none" />
            ))}
          </g>
          <g className="hs-obj hs-fold" style={{ '--i': 5 }}>
            <rect x="420" y="284" width="96" height="26" rx="7" fill="#ec8365" />
            <rect x="420" y="302" width="96" height="8" rx="3" fill="#e2735a" />
            {[428, 436, 444, 452, 460, 468, 476, 484, 492, 500, 508].map((x) => (
              <line key={x} x1={x} y1="303" x2={x} y2="309" stroke="#f6b8a6" strokeWidth="1.5" />
            ))}
          </g>
        </g>
      </svg>
      <div className="hs-layer hs-float">
        <StudioNote />
      </div>
    </div>
  );
}
