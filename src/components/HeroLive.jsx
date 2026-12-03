import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Check, Code2, Hammer, Mic, Palette, PhoneOff, Play, ThumbsUp } from 'lucide-react';
import { formatPrice } from '../lib/format.js';
import { BRAND } from '../lib/constants.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { RiseWords } from './Motion.jsx';
import { Status, Swatch } from './ui.jsx';

/* ---------- Pointer helpers ---------- */
// Writes the pointer position into CSS variables, throttled to one update per frame.
function usePointerVars(ref, write) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover)').matches) return undefined;
    let frame = 0;
    let last;
    const onMove = (e) => {
      last = e;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          write(el, last);
        });
      }
    };
    const onLeave = () => el.classList.remove('pointer-in');
    const onEnter = () => el.classList.add('pointer-in');
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref, write]);
}

const writeSpotlight = (el, e) => {
  const glow = el.querySelector('.hero-glow');
  if (!glow) return;
  const r = glow.getBoundingClientRect();
  glow.style.setProperty('--mx', `${e.clientX - r.left}px`);
  glow.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const writeParallax = (el, e) => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
};

/* ---------- Hero ---------- */
export function Hero() {
  const ref = useRef(null);
  usePointerVars(ref, writeSpotlight);
  return (
    <section className="hero band" ref={ref}>
      <div className="hero-glow" aria-hidden="true" />
      <div className="page hero-grid">
        <div>
          <span className="tag">Crafts, clothing &amp; software studio</span>
          <h1>
            <RiseWords text="We make things by hand and build software that works" />
          </h1>
        </div>
        <div>
          <ul className="hero-points">
            <li>Candles, painted shoes and knitwear from our workshop</li>
            <li>Custom designs made to your size, colours and idea</li>
            <li>Online shops, SaaS tools and chatbots for your business</li>
            <li>Stalled MERN projects rescued, optimised or rebuilt</li>
          </ul>
          <div className="btn-row">
            <Link to="/meetings" className="btn btn-light">Book a call</Link>
            <Link to="/crafts" className="btn btn-ghost">Shop the workshop</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Showcase pieces ---------- */
// Repeats `fn` every `ms` while the page is visible, unless motion is reduced or paused.
function useTicker(ms, paused) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1);
    }, ms);
    return () => clearInterval(id);
  }, [ms, paused]);
  return tick;
}

function ProductCarousel({ products: list }) {
  const products = list || [];
  const [hover, setHover] = useState(false);
  const tick = useTicker(3400, hover || products.length <= 2);
  const pages = Math.max(1, Math.ceil(products.length / 2));
  const page = tick % pages;
  const shown = products.slice(page * 2, page * 2 + 2);

  return (
    <div className="show-panel" data-dye="madder" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="show-label">
        <Hammer size={16} /> From the workshop
        {pages > 1 && (
          <span className="dots" aria-hidden="true">
            {Array.from({ length: pages }, (_, i) => (
              <i key={i} className={i === page ? 'on' : ''} />
            ))}
          </span>
        )}
      </div>
      <div className="show-products" key={page}>
        {shown.map((p) => (
          <Link key={p._id} to={`/products/${p.slug}`} className="show-product">
            <div className="product-media">
              {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <Swatch title={p.title} section={p.section} />}
            </div>
            <strong>{p.title}</strong>
            <span className="muted">{formatPrice(p.price)}</span>
          </Link>
        ))}
      </div>
      <Link to="/request-design" className="btn btn-small btn-ghost" style={{ marginTop: 'auto' }}>
        Request a custom design
      </Link>
    </div>
  );
}

// A project being built: items tick off one by one, the bar follows, then it starts again.
function BuildWindow({ services: list }) {
  const services = list || [];
  const items = services.slice(0, 4);
  const reduced = prefersReducedMotion();
  const tick = useTicker(1100, items.length === 0);
  const cycle = items.length + 2; // two beats to rest on "done" before restarting
  const step = reduced ? items.length : Math.min(items.length, tick % cycle);
  const pct = items.length ? Math.round((step / items.length) * 100) : 0;

  return (
    <div className="window">
      <div className="window-bar"><i /><i /><i /> yourproject.app</div>
      <div className="window-body">
        <div className="show-label"><Code2 size={16} /> Your software project</div>
        {items.map((s, i) => (
          <div className={`check-row${i < step ? ' done' : ''}${i === step ? ' current' : ''}`} key={s._id}>
            <span className="tick" aria-hidden="true">{i < step && <Check size={12} strokeWidth={3} />}</span>
            <span>{s.title}</span>
          </div>
        ))}
        <div>
          <div className="show-label" style={{ justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>{pct === 100 ? 'Ready to launch' : 'Build progress'}</span>
            <span className="muted">{pct}%</span>
          </div>
          <div className="progress live"><span style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
    </div>
  );
}

function CallTimer() {
  const tick = useTicker(1000, false);
  const secs = 754 + tick; // starts at 12:34
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return <span className="call-timer">{mm}:{ss}</span>;
}

function CallPanel() {
  const settings = useSettings();
  const channel = settings.youtube.channelUrl;
  return (
    <div className="show-panel">
      <div className="call-card">
        <div className="show-label" style={{ color: '#fff', justifyContent: 'space-between' }}>
          <span className="show-label" style={{ color: '#fff' }}>
            <span className="live-dot" aria-hidden="true" /> Video call
          </span>
          <CallTimer />
        </div>
        <div>
          <strong>Advertising my app</strong>
          <div className="call-sub">Tuesday at 10:00, 30 minutes</div>
        </div>
        <div className="wave" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <div className="btn-row" style={{ justifyContent: 'space-between' }}>
          <div className="avatars" aria-hidden="true">
            <span style={{ background: 'var(--coral)' }}>A</span>
            <span style={{ background: 'var(--blue-strong)' }}>{BRAND.short[0]}</span>
          </div>
          <div className="call-actions" aria-hidden="true">
            <span><Mic size={16} /></span>
            <span><PhoneOff size={16} /></span>
          </div>
        </div>
      </div>
      <div className="btn-row" style={{ justifyContent: 'space-between' }}>
        <span className="show-label"><CalendarClock size={16} /> Meeting request</span>
        <Status value="scheduled" />
      </div>
      <a
        className="video-tile"
        href={channel || '/youtube'}
        target={channel ? '_blank' : undefined}
        rel="noreferrer"
      >
        <span className="video-play" aria-hidden="true"><Play size={18} fill="#fff" /></span>
        <span className="video-caption">
          <strong>Watch us make things</strong>
          <small>on our YouTube channel</small>
        </span>
        <span className="video-progress" aria-hidden="true"><i /></span>
      </a>
    </div>
  );
}

/* ---------- Showcase ---------- */
// A live collage of the studio: real products, real services, and the call flow.
export function Showcase({ products, services }) {
  const ref = useRef(null);
  usePointerVars(ref, writeParallax);
  return (
    <section className="showcase-wrap" aria-label="A look inside the studio" ref={ref}>
      <div className="page">
        <div className="showcase">
          <span className="bubble bubble-1" aria-hidden="true"><Palette size={22} /></span>
          <span className="bubble bubble-2" aria-hidden="true"><Code2 size={22} /></span>
          <span className="bubble bubble-3" aria-hidden="true"><ThumbsUp size={22} /></span>
          <ProductCarousel products={products} />
          <BuildWindow services={services} />
          <CallPanel />
        </div>
      </div>
    </section>
  );
}
