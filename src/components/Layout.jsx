import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Clapperboard,
  House,
  Mail,
  Megaphone,
  Menu,
  Phone,
  ShoppingBag,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import { BRAND } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useRevealOnScroll, useTileSpotlight } from '../lib/motion.js';

export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#2255E9" />
      <rect x="7" y="7" width="11" height="11" rx="3.5" fill="#fff" />
      <rect x="14" y="14" width="11" height="11" rx="3.5" fill="#EC8365" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link to="/" className="wordmark" aria-label={`${BRAND.name} home`}>
      <LogoMark />
      {BRAND.name}
    </Link>
  );
}

function Header() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const moreRef = useRef(null);
  const lastCount = useRef(count);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (count > lastCount.current) {
      setBump(true);
      const id = setTimeout(() => setBump(false), 600);
      lastCount.current = count;
      return () => clearTimeout(id);
    }
    lastCount.current = count;
    return undefined;
  }, [count]);

  useEffect(() => {
    setOpen(false);
    if (moreRef.current) moreRef.current.open = false;
  }, [location.pathname]);

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="page">
        <div className="nav-pill">
          <Wordmark />
          <nav id="main-nav" className={`main-nav${open ? ' open' : ''}`} aria-label="Main">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/crafts">Arts &amp; crafts</NavLink>
            <NavLink to="/clothes">Clothes</NavLink>
            <NavLink to="/software">Software</NavLink>
            <NavLink to="/journal">Journal</NavLink>
            <details className="nav-more" ref={moreRef}>
              <summary>
                More <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <div className="nav-more-panel">
                <Link to="/youtube"><Youtube size={18} aria-hidden="true" /> YouTube</Link>
                <Link to="/advertise"><Megaphone size={18} aria-hidden="true" /> Advertise with us</Link>
                <Link to="/meetings"><Video size={18} aria-hidden="true" /> Book a call</Link>
                <Link to="/room-sharing"><House size={18} aria-hidden="true" /> Room sharing helper</Link>
              </div>
            </details>
            {user ? <NavLink to="/dashboard">My page</NavLink> : <NavLink to="/login">Sign in</NavLink>}
            {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          </nav>
          <div className="header-tools">
            <Link to="/basket" className={`basket-link${bump ? ' bump' : ''}`} aria-label={`Basket, ${count} item${count === 1 ? '' : 's'}`}>
              <ShoppingBag size={19} aria-hidden="true" />
              {count > 0 && <span className="basket-count">{count}</span>}
            </Link>
            <Link to="/meetings" className="btn btn-dark header-cta">Book a call</Link>
            <button
              type="button"
              className="btn btn-dark btn-small menu-toggle"
              aria-expanded={open}
              aria-controls="main-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const settings = useSettings();
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="page">
        <div className="footer-top">
          <div>
            <Wordmark />
            {settings.contactEmail && (
              <div className="footer-contact">
                <span className="round"><Mail size={16} aria-hidden="true" /></span>
                <div>
                  <small>Email us at</small>
                  <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
                </div>
              </div>
            )}
            {settings.contactPhone && (
              <div className="footer-contact">
                <span className="round"><Phone size={16} aria-hidden="true" /></span>
                <div>
                  <small>Call us on</small>
                  <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}>{settings.contactPhone}</a>
                </div>
              </div>
            )}
          </div>
          <div className="footer-about">
            <h2>Handmade goods and working software, from one studio.</h2>
            <p>
              We make candles, painted shoes and knitwear in our workshop, and we build online shops, SaaS tools and
              chatbots for small businesses.
            </p>
            <Link to="/meetings" className="btn btn-small">Book a call</Link>
          </div>
        </div>
        <ul className="footer-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/crafts">Arts &amp; crafts</Link></li>
          <li><Link to="/clothes">Clothes</Link></li>
          <li><Link to="/software">Software</Link></li>
          <li><Link to="/request-design">Request a design</Link></li>
          <li><Link to="/journal">Journal</Link></li>
          <li><Link to="/advertise">Advertise with us</Link></li>
          <li><Link to="/room-sharing">Room sharing helper</Link></li>
        </ul>
        <div className="footer-base">
          <span>© {year} {BRAND.name}</span>
          <div className="socials">
            {settings.youtube.channelUrl && (
              <a href={settings.youtube.channelUrl} target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube size={16} />
              </a>
            )}
            <Link to="/youtube" aria-label="Videos"><Clapperboard size={16} /></Link>
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} aria-label="Email"><Mail size={16} /></a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Layout() {
  const { pathname, hash } = useLocation();
  useRevealOnScroll();
  useTileSpotlight();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <div className="site">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function NotFound() {
  return (
    <div className="page">
      <header className="page-head">
        <span className="tag">Page not found</span>
        <h1>We couldn’t find that page</h1>
        <p className="lede">The link may be old, or the page may have moved.</p>
        <div className="btn-row">
          <Link to="/" className="btn btn-light">Go to the home page</Link>
          <Link to="/crafts" className="btn btn-ghost">Browse the shop</Link>
        </div>
      </header>
    </div>
  );
}
