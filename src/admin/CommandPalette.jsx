import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, ExternalLink, LogOut, Plus, Search } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ALL_LINKS } from './nav.js';

/**
 * Ctrl/⌘ + K: jump to any admin page, run a quick action, or open a
 * product, design, service, project or post straight into its edit form.
 */
export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [records, setRecords] = useState([]);
  const input = useRef(null);
  const list = useRef(null);

  // Load searchable records the first time the palette opens.
  useEffect(() => {
    if (!open || records.length) return;
    const sources = ALL_LINKS.filter((l) => l.source);
    Promise.all(
      sources.map((l) =>
        api(l.source)
          .then((rows) =>
            rows.map((r) => ({
              id: `${l.to}:${r._id}`,
              label: r[l.titleField || 'title'],
              hint: l.label,
              icon: l.icon,
              run: () => navigate(`${l.to}?edit=${r._id}`),
            }))
          )
          .catch(() => [])
      )
    ).then((groups) => setRecords(groups.flat()));
  }, [open, records.length, navigate]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo(() => {
    const pages = ALL_LINKS.map((l) => ({ id: l.to, label: l.label, hint: 'Go to page', icon: l.icon, run: () => navigate(l.to) }));
    const actions = [
      ...ALL_LINKS.filter((l) => l.addable).map((l) => ({
        id: `add:${l.to}`,
        label: `Add a ${l.addable}`,
        hint: 'Action',
        icon: Plus,
        run: () => navigate(`${l.to}?new=1`),
      })),
      { id: 'site', label: 'View the site', hint: 'Opens in a new tab', icon: ExternalLink, run: () => window.open('/', '_blank', 'noopener') },
      { id: 'logout', label: 'Sign out', hint: 'Action', icon: LogOut, run: () => logout() },
    ];
    const q = query.trim().toLowerCase();
    const all = [...pages, ...actions, ...(q ? records : [])];
    if (!q) return all.slice(0, 12);
    return all
      .filter((i) => i.label?.toLowerCase().includes(q))
      .sort((a, b) => a.label.toLowerCase().indexOf(q) - b.label.toLowerCase().indexOf(q))
      .slice(0, 14);
  }, [query, records, navigate, logout]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  function run(item) {
    onClose();
    item.run();
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      run(items[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  }

  return (
    <div className="modal-backdrop palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search and jump">
        <label className="palette-input">
          <Search size={18} aria-hidden="true" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pages, actions, products, posts…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `pal-${active}` : undefined}
          />
          <kbd>Esc</kbd>
        </label>
        <ul className="palette-list" id="palette-list" role="listbox" ref={list}>
          {items.length === 0 && <li className="palette-empty">Nothing matches “{query}”.</li>}
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                id={`pal-${i}`}
                role="option"
                aria-selected={i === active}
                className="palette-item"
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  run(item);
                }}
              >
                <span className="palette-icon">{Icon && <Icon size={16} aria-hidden="true" />}</span>
                <span className="palette-label">{item.label}</span>
                <span className="palette-hint">{item.hint}</span>
                {i === active && <CornerDownLeft size={14} className="palette-enter" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
          <span><kbd>Enter</kbd> to open</span>
          <span><kbd>Ctrl</kbd><kbd>K</kbd> anytime</span>
        </div>
      </div>
    </div>
  );
}
