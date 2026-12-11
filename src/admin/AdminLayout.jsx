import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, CheckCircle2, ChevronDown, ExternalLink, LogOut, Menu, Search, X } from 'lucide-react';
import { BRAND } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { LogoMark, NotFound } from '../components/Layout.jsx';
import { Loading } from '../components/ui.jsx';
import { AdminStatsProvider, openCount, useAdminStats } from './AdminData.jsx';
import { ConfirmProvider, useShortcut } from './Feedback.jsx';
import CommandPalette from './CommandPalette.jsx';
import { ALL_LINKS, MENU, NAV } from './nav.js';
import '../styles/admin.css';
import '../styles/admin-polish.css';

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/** Closes a popover on outside click or Escape. */
function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen, ref]);
}

function Count({ n }) {
  return n ? <span className="nav-badge" key={n} aria-label={`${n} new`}>{n}</span> : null;
}

/* ---------- Menu strip item (plain link, or a dropdown list) ---------- */
function MenuItem({ entry, open, onOpen, onClose }) {
  const { stats } = useAdminStats();
  const { pathname } = useLocation();
  const closeTimer = useRef(null);

  if (entry.link) {
    const { to, end, count } = entry.link;
    const n = stats && count ? count(stats) : 0;
    return (
      <NavLink to={to} end={end} className="menu-item">
        {entry.label}
        {n > 0 && <span className="menu-count" key={n}>{n}</span>}
      </NavLink>
    );
  }

  const active = entry.items.some((l) => pathname === l.to || pathname.startsWith(`${l.to}/`));
  const n = stats ? entry.items.reduce((sum, l) => sum + (l.count ? l.count(stats) || 0 : 0), 0) : 0;
  // Opens on hover (with a short grace period when leaving) and on click.
  const enter = () => {
    clearTimeout(closeTimer.current);
    onOpen();
  };
  const leave = () => {
    closeTimer.current = setTimeout(onClose, 160);
  };

  return (
    <div className="menu-drop" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        className={`menu-item${active ? ' active' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => (open ? onClose() : onOpen())}
      >
        {entry.label}
        {n > 0 && <span className="menu-count" key={n}>{n}</span>}
        <ChevronDown size={14} className="menu-chev" aria-hidden="true" />
      </button>
      {open && (
        <ul className="menu-list" role="menu" aria-label={entry.label}>
          {entry.items.map(({ to, label, icon: Icon, count, soon }) => {
            const c = stats && count ? count(stats) : 0;
            return (
              <li key={to} role="none">
                <NavLink to={to} role="menuitem" className="menu-list-link" onClick={onClose}>
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                  {soon ? <span className="side-soon">Planned</span> : c > 0 ? <span className="menu-count">{c}</span> : null}
                </NavLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Bell ---------- */
function Notifications() {
  const { stats } = useAdminStats();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  const total = openCount(stats);
  const items = ALL_LINKS.filter((l) => l.count && stats && l.count(stats)).map((l) => ({ ...l, n: l.count(stats) }));

  return (
    <div className="notif" ref={ref}>
      <button
        type="button"
        className="icon-btn bell"
        aria-label={total ? `${total} things need your attention` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Bell size={18} />
        {total > 0 && <span className="bell-dot" key={total}>{total}</span>}
      </button>
      {open && (
        <div className="notif-panel" role="dialog" aria-label="Waiting for you">
          <h2>Waiting for you</h2>
          {items.length === 0 ? (
            <p className="notif-empty">
              <CheckCircle2 size={18} aria-hidden="true" /> All caught up.
            </p>
          ) : (
            <ul>
              {items.map(({ to, label, icon: Icon, n }) => (
                <li key={to}>
                  <Link to={to} onClick={() => setOpen(false)}>
                    <span className="todo-icon"><Icon size={16} aria-hidden="true" /></span>
                    <span>{label}</span>
                    <strong>{n}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Account menu ---------- */
function AccountMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  return (
    <div className="account" ref={ref}>
      <button type="button" className="account-btn" aria-expanded={open} aria-label="Account" onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
      </button>
      {open && (
        <div className="account-panel" role="menu">
          <div className="account-who">
            <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
            <span>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <a href="/" target="_blank" rel="noreferrer" role="menuitem" onClick={() => setOpen(false)}>
            <ExternalLink size={16} aria-hidden="true" /> View the site
          </a>
          <button type="button" role="menuitem" onClick={logout}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Mobile sheet with every section ---------- */
function MobileMenu({ onClose }) {
  const { stats } = useAdminStats();
  return (
    <div className="mobile-sheet" role="dialog" aria-modal="true" aria-label="Admin menu">
      {NAV.map((g, gi) => (
        <div className="mobile-group" key={g.title || gi}>
          {g.title && <h2>{g.title}</h2>}
          {g.links.map(({ to, label, icon: Icon, count, end, soon }) => (
            <NavLink key={to} to={to} end={end} className="mobile-link" onClick={onClose}>
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {soon ? <span className="side-soon">Planned</span> : <Count n={stats && count ? count(stats) : 0} />}
            </NavLink>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- Shell ---------- */
function Shell() {
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);
  useDismiss(Boolean(openMenu), () => setOpenMenu(null), menuRef);
  useShortcut('k', () => setPaletteOpen((o) => !o));
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="admin admin-topnav">
      <header className={`admin-top${scrolled ? ' scrolled' : ''}`}>
        <div className="top-row">
          <Link to="/admin" className="side-brand">
            <LogoMark size={30} />
            <span>
              {BRAND.name}
              <small>Studio admin</small>
            </span>
          </Link>
          <div className="top-tools">
            <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)} aria-label="Search or jump to (Ctrl K)">
              <Search size={16} aria-hidden="true" />
              <span>Search…</span>
              <kbd>Ctrl K</kbd>
            </button>
            <Notifications />
            <AccountMenu />
            <button
              type="button"
              className="icon-btn mobile-toggle"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <nav className="menubar" aria-label="Admin" ref={menuRef}>
          <div className="menubar-inner">
            {MENU.map((entry) => (
              <MenuItem
                key={entry.label}
                entry={entry}
                open={openMenu === entry.label}
                onOpen={() => setOpenMenu(entry.label)}
                onClose={() => setOpenMenu((o) => (o === entry.label ? null : o))}
              />
            ))}
          </div>
        </nav>

        {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}
      </header>

      <main className="admin-main" id="main">
        {/* Re-keyed per page so each page fades in. */}
        <div className="page-enter" key={pathname}>
          <Outlet />
        </div>
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

export default function AdminLayout() {
  const { ready, isAdmin } = useAuth();
  if (!ready) return <div className="page"><Loading /></div>;
  // Hidden from regular users: behave as if the page doesn't exist.
  if (!isAdmin) return <NotFound />;
  return (
    <AdminStatsProvider>
      <ConfirmProvider>
        <Shell />
      </ConfirmProvider>
    </AdminStatsProvider>
  );
}

export function AdminHead({ title, lede, icon: Icon, children }) {
  return (
    <header className="admin-head">
      <div className="admin-head-text">
        {Icon && (
          <span className="head-icon" aria-hidden="true">
            <Icon size={20} />
          </span>
        )}
        <div>
          <h1>{title}</h1>
          {lede && <p>{lede}</p>}
        </div>
      </div>
      {children && <div className="admin-head-actions">{children}</div>}
    </header>
  );
}
