import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  FileText,
  FolderKanban,
  Images,
  Megaphone,
  MessageSquareQuote,
  Package,
  PenTool,
  Plus,
  ShoppingCart,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { formatDate, formatPrice } from '../lib/format.js';
import { ENQUIRY_TYPE_LABELS, INTEREST_OPTIONS } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorNote, Field, Status } from '../components/ui.jsx';
import { AdminHead, initials } from './AdminLayout.jsx';
import { openCount, useAdminStats } from './AdminData.jsx';
import { SkeletonList, SkeletonPanels, SkeletonRows, useConfirm } from './Feedback.jsx';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function timeAgo(date) {
  const mins = Math.round((Date.now() - new Date(date)) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return formatDate(date);
}

const INBOX_PATH = { design: '/admin/design-requests', quote: '/admin/quotes', advertising: '/admin/advertising', contact: '/admin/messages' };
const INTEREST_COLOR = { crafts: 'var(--coral)', clothes: 'var(--violet)', it: 'var(--blue-strong)' };

function useActivityData() {
  const enquiries = useApi('/enquiries');
  const orders = useApi('/orders');
  const meetings = useApi('/meetings');
  const loading = enquiries.loading || orders.loading || meetings.loading;

  const recent = useMemo(
    () =>
      [
        ...(enquiries.data || []).map((e) => ({
          id: e._id, who: e.name, what: e.subject, kind: ENQUIRY_TYPE_LABELS[e.type],
          status: e.status, at: e.createdAt, to: INBOX_PATH[e.type], group: 'requests',
        })),
        ...(orders.data || []).map((o) => ({
          id: o._id, who: o.user?.name || 'Deleted user', what: `Order, ${formatPrice(o.total)}`, kind: 'Order',
          status: o.status, at: o.createdAt, to: '/admin/orders', group: 'orders',
        })),
        ...(meetings.data || []).map((m) => ({
          id: m._id, who: m.user?.name || 'Deleted user', what: m.subject, kind: m.mode === 'video' ? 'Video call' : 'Audio call',
          status: m.status, at: m.createdAt, to: '/admin/meetings', group: 'meetings',
        })),
      ].sort((a, b) => new Date(b.at) - new Date(a.at)),
    [enquiries.data, orders.data, meetings.data]
  );
  return { recent, loading };
}

/* ---------- 14-day activity chart (single series, bars) ---------- */
const DAY = 86400000;
const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
};
const dayFmt = new Intl.DateTimeFormat('en-IE', { weekday: 'short', day: 'numeric', month: 'short' });

function ActivityChart({ items }) {
  const [hover, setHover] = useState(null);
  const days = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const list = Array.from({ length: 14 }, (_, i) => {
      const date = new Date(start.getTime() - (13 - i) * DAY);
      return { date, key: dayKey(date), orders: 0, requests: 0, meetings: 0, total: 0 };
    });
    const byKey = Object.fromEntries(list.map((d) => [d.key, d]));
    for (const it of items) {
      const d = byKey[dayKey(it.at)];
      if (!d) continue;
      d[it.group] += 1;
      d.total += 1;
    }
    return list;
  }, [items]);

  const max = Math.max(1, ...days.map((d) => d.total));
  // A tidy axis: round the top up to an even number, three gridlines.
  const top = max <= 4 ? 4 : Math.ceil(max / 2) * 2;
  const peak = days.reduce((best, d) => (d.total > best.total ? d : best), days[0]);
  const total = days.reduce((s, d) => s + d.total, 0);

  return (
    <section className="panel chart-panel">
      <div className="panel-head">
        <div>
          <h2>New activity, last 14 days</h2>
          <p className="muted small">Orders, requests and meeting requests per day.</p>
        </div>
        <div className="chart-total">
          <strong>{total}</strong>
          <span>in 14 days</span>
        </div>
      </div>

      <div className="chart" role="img" aria-label={`Bar chart: ${total} new items over the last 14 days. Busiest day ${dayFmt.format(peak.date)} with ${peak.total}.`}>
        <div className="chart-grid" aria-hidden="true">
          {[top, top / 2, 0].map((v) => (
            <div key={v} className="chart-gridline"><span>{v}</span></div>
          ))}
        </div>
        <div className="chart-bars">
          {days.map((d, i) => {
            const h = (d.total / top) * 100;
            const isPeak = d === peak && d.total > 0;
            const isToday = i === days.length - 1;
            return (
              <div
                key={d.key}
                className={`chart-col${hover === i ? ' hover' : ''}`}
                tabIndex={0}
                aria-label={`${dayFmt.format(d.date)}: ${d.total}`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                <div className="chart-bar-track">
                  {isPeak && hover === null && <span className="chart-peak">{d.total}</span>}
                  <span className="chart-bar" style={{ height: d.total ? `max(${h}%, 4px)` : 0, '--i': i }} />
                </div>
                <span className={`chart-x${isToday ? ' today' : ''}`}>
                  {isToday ? 'Today' : i % 2 === 1 ? d.date.getDate() : ''}
                </span>
                {hover === i && (
                  <div className={`chart-tip${i > 9 ? ' left' : ''}`} role="tooltip">
                    <strong>{dayFmt.format(d.date)}</strong>
                    <span><i>Orders</i> {d.orders}</span>
                    <span><i>Requests</i> {d.requests}</span>
                    <span><i>Meetings</i> {d.meetings}</span>
                    <b>{d.total} in total</b>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <table className="visually-hidden">
        <caption>New activity per day</caption>
        <thead><tr><th>Day</th><th>Orders</th><th>Requests</th><th>Meetings</th><th>Total</th></tr></thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}><td>{dayFmt.format(d.date)}</td><td>{d.orders}</td><td>{d.requests}</td><td>{d.meetings}</td><td>{d.total}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* ---------- Overview page ---------- */
export function Overview() {
  const { user } = useAuth();
  const { stats: s, error, refresh } = useAdminStats();
  const activity = useActivityData();

  if (!s && error) return <ErrorNote error={error} onRetry={refresh} />;
  if (!s) return <SkeletonPanels />;

  const byType = s.newEnquiriesByType || {};
  const todo = [
    { to: '/admin/orders', icon: ShoppingCart, n: s.ordersAwaiting, one: 'Order awaiting payment', many: 'Orders awaiting payment' },
    { to: '/admin/design-requests', icon: PenTool, n: byType.design || 0, one: 'New design request', many: 'New design requests' },
    { to: '/admin/quotes', icon: MessageSquareQuote, n: byType.quote || 0, one: 'New quote request', many: 'New quote requests' },
    { to: '/admin/meetings', icon: Video, n: s.meetingsRequested, one: 'Meeting to schedule', many: 'Meetings to schedule' },
    { to: '/admin/advertising', icon: Megaphone, n: byType.advertising || 0, one: 'Advertising request', many: 'Advertising requests' },
  ];
  const open = openCount(s);
  const totalInterest = INTEREST_OPTIONS.reduce((sum, o) => sum + (s.usersByInterest[o.value] || 0), 0);
  const catalogue = [
    { to: '/admin/products', icon: Package, label: 'Products on sale', n: s.products },
    { to: '/admin/designs', icon: Images, label: 'Designs in the gallery', n: s.designs },
    { to: '/admin/posts', icon: FileText, label: 'Published journal posts', n: s.posts },
    { to: '/admin/projects', icon: FolderKanban, label: 'Software projects', n: s.projects },
  ];

  return (
    <>
      <section className="welcome">
        <div>
          <h1>
            {greeting()}, {user.name.split(' ')[0]}
          </h1>
          <p>
            {open === 0
              ? 'You’re all caught up. Nothing is waiting for a reply.'
              : `${open} ${open === 1 ? 'thing needs' : 'things need'} your attention today.`}
          </p>
        </div>
        <div className="welcome-actions">
          <Link to="/admin/products?new=1" className="btn btn-light">
            <Plus size={16} aria-hidden="true" /> Add a product
          </Link>
          <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost">View the site</a>
        </div>
      </section>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>To do</h2>
            {open > 0 && <span className="side-count">{open}</span>}
          </div>
          <ul className="todo">
            {todo.map(({ to, icon: Icon, n, one, many }) => (
              <li key={to}>
                <Link to={to} className={n ? 'todo-item' : 'todo-item clear'}>
                  <span className="todo-icon"><Icon size={18} aria-hidden="true" /></span>
                  <span className="todo-label">{n === 1 ? one : many}</span>
                  {n ? (
                    <span className="todo-n">{n}</span>
                  ) : (
                    <span className="todo-clear"><CheckCircle2 size={16} aria-hidden="true" /> All clear</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <ActivityChart items={activity.recent} />

        <section className="panel">
          <div className="panel-head">
            <h2>Recent activity</h2>
          </div>
          {activity.loading ? (
            <SkeletonList rows={4} />
          ) : activity.recent.length === 0 ? (
            <p className="muted">Nothing yet. New orders, requests and meetings will appear here.</p>
          ) : (
            <ul className="feed">
              {activity.recent.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link to={a.to} className="feed-item">
                    <span className="avatar" aria-hidden="true">{initials(a.who)}</span>
                    <span className="feed-text">
                      <strong>{a.what}</strong>
                      <small>
                        {a.kind} from {a.who}, {timeAgo(a.at)}
                      </small>
                    </span>
                    <Status value={a.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="stack-panels">
          <section className="panel">
            <div className="panel-head">
              <h2>Visitors by interest</h2>
              <Link to="/admin/users" className="panel-link">
                {s.users} accounts <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <p className="muted small">People choose this when they sign up. It decides what their page shows first.</p>
            {totalInterest > 0 ? (
              <div className="interest-bar" role="img" aria-label={INTEREST_OPTIONS.map((o) => `${o.label}: ${s.usersByInterest[o.value] || 0}`).join(', ')}>
                {INTEREST_OPTIONS.map((o) => {
                  const n = s.usersByInterest[o.value] || 0;
                  return n ? <span key={o.value} style={{ flex: n, background: INTEREST_COLOR[o.value] }} /> : null;
                })}
              </div>
            ) : (
              <div className="interest-bar empty" />
            )}
            <ul className="legend">
              {INTEREST_OPTIONS.map((o) => {
                const n = s.usersByInterest[o.value] || 0;
                return (
                  <li key={o.value}>
                    <i style={{ background: INTEREST_COLOR[o.value] }} />
                    {o.label}
                    <strong>{n}</strong>
                    <span className="muted">{totalInterest ? Math.round((n / totalInterest) * 100) : 0}%</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>On the site</h2>
            </div>
            <ul className="catalogue">
              {catalogue.map(({ to, icon: Icon, label, n }) => (
                <li key={to}>
                  <span className="todo-icon"><Icon size={18} aria-hidden="true" /></span>
                  <Link to={to} className="catalogue-label">{label}</Link>
                  <strong>{n}</strong>
                  <Link to={`${to}?new=1`} className="icon-btn" aria-label={`Add to ${label.toLowerCase()}`} title="Add new">
                    <Plus size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

/* ---------- Users ---------- */
const INTEREST_LABEL = Object.fromEntries(INTEREST_OPTIONS.map((o) => [o.value, o.label]));

const EMPTY_NEW_USER = {
  name: '',
  email: '',
  password: '',
  phone: '',
  interest: INTEREST_OPTIONS[0].value,
  role: 'user',
};

function CreateUserDialog({ onClose, onCreated }) {
  const toast = useToast();
  const firstField = useRef(null);
  const [form, setForm] = useState(EMPTY_NEW_USER);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e) => e.key === 'Escape' && !saving && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  function update(patch) {
    setForm((f) => ({ ...f, ...patch }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Enter a name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address.';
    if (form.password.length < 8) errs.password = 'Use at least 8 characters.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate() || saving) return;
    setSaving(true);
    try {
      const saved = await api('/users', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          interest: form.interest,
          role: form.role,
          phone: form.phone.trim() || undefined,
        },
      });
      onCreated(saved);
      toast({ message: `${saved.name} added as ${saved.role === 'admin' ? 'an admin' : 'a customer'}.` });
      onClose();
    } catch (err) {
      toast({ message: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="modal modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-user-title"
        onSubmit={submit}
      >
        <span className="modal-icon" aria-hidden="true">
          <UserPlus size={20} />
        </span>
        <h2 id="create-user-title">Add a new user</h2>
        <p>Create an account. They can sign in with the email and password you set here.</p>
        <div className="form-grid" style={{ marginTop: '1.1rem' }}>
          <Field label="Full name" error={errors.name}>
            <input
              ref={firstField}
              type="text"
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
              autoComplete="off"
              required
              maxLength={80}
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update({ email: e.target.value })}
              autoComplete="off"
              required
            />
          </Field>
          <Field label="Password" hint="at least 8 characters" error={errors.password}>
            <input
              type="text"
              value={form.password}
              onChange={(e) => update({ password: e.target.value })}
              autoComplete="new-password"
              required
              minLength={8}
            />
          </Field>
          <Field label="Phone" hint="optional">
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update({ phone: e.target.value })}
              autoComplete="off"
            />
          </Field>
          <Field label="Interested in">
            <select value={form.interest} onChange={(e) => update({ interest: e.target.value })}>
              {INTEREST_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Role">
            <select value={form.role} onChange={(e) => update({ role: e.target.value })}>
              <option value="user">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </Field>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Creating…' : 'Create user'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function UsersAdmin() {
  const { user: me } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useApi('/users');
  const [creating, setCreating] = useState(false);

  async function setRole(u, role) {
    const giving = role === 'admin';
    const ok = await confirm({
      title: giving ? `Give ${u.name} admin access?` : `Remove admin access from ${u.name}?`,
      message: giving
        ? 'They’ll be able to open this panel and change products, orders and settings.'
        : 'They’ll keep their customer account but can no longer open this panel.',
      confirmLabel: giving ? 'Make admin' : 'Remove admin',
      tone: giving ? undefined : 'danger',
    });
    if (!ok) return;
    try {
      const saved = await api(`/users/${u._id}`, { method: 'PATCH', body: { role } });
      setData((list) => list.map((x) => (x._id === saved._id ? saved : x)));
      toast({ message: giving ? `${u.name} is now an admin.` : `${u.name} is no longer an admin.` });
    } catch (err) {
      toast({ message: err.message });
    }
  }

  return (
    <>
      <AdminHead icon={Users} title="Users" lede="Everyone with an account. Admins can open this panel.">
        <button type="button" className="btn" onClick={() => setCreating(true)}>
          <UserPlus size={16} aria-hidden="true" /> Create user
        </button>
      </AdminHead>
      {creating && (
        <CreateUserDialog
          onClose={() => setCreating(false)}
          onCreated={(u) => setData((list) => [u, ...(list || [])])}
        />
      )}
      {loading && <SkeletonRows rows={5} cols={4} />}
      <ErrorNote error={error} onRetry={reload} />
      {data && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Person</th>
                <th scope="col">Interested in</th>
                <th scope="col">Joined</th>
                <th scope="col">Role</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="person">
                      <span className="avatar" aria-hidden="true">{initials(u.name)}</span>
                      <span>
                        <strong>{u.name}</strong>
                        <small>{u.email}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="interest-pill" style={{ '--c': INTEREST_COLOR[u.interest] }}>
                      {INTEREST_LABEL[u.interest]}
                    </span>
                  </td>
                  <td className="muted">{formatDate(u.createdAt)}</td>
                  <td>{u.role === 'admin' ? <span className="status" data-tone="new">Admin</span> : <span className="muted">Customer</span>}</td>
                  <td className="actions">
                    {u._id !== me._id &&
                      (u.role === 'admin' ? (
                        <button type="button" className="btn btn-quiet btn-small" onClick={() => setRole(u, 'user')}>Remove admin</button>
                      ) : (
                        <button type="button" className="btn btn-quiet btn-small" onClick={() => setRole(u, 'admin')}>Make admin</button>
                      ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
