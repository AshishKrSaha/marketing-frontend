import { useEffect, useRef, useState } from 'react';
import { Inbox, Mail, Megaphone, MessageSquareQuote, PenTool, Phone, ShoppingCart, Trash2, X } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { formatDate, formatDateTime, formatPrice, statusLabel } from '../lib/format.js';
import { ENQUIRY_STATUSES, ORDER_STATUSES, PAYMENT_STATUSES } from '../lib/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorNote, Field, Status } from '../components/ui.jsx';
import { AdminHead, initials } from './AdminLayout.jsx';
import { useAdminStats } from './AdminData.jsx';
import { SkeletonList, Spinner, useConfirm, useShortcut } from './Feedback.jsx';

const isWide = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1000px)').matches;
const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/* ---------- Shared building blocks ---------- */
export function Drawer({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head">
          <h2 id="drawer-title">{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Details({ rows }) {
  return (
    <dl className="detail-list">
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
    </dl>
  );
}

export function FilterChips({ value, onChange, statuses, counts = {} }) {
  return (
    <div className="filter-chips" role="group" aria-label="Filter by status">
      <button type="button" className="fchip" aria-pressed={!value} onClick={() => onChange('')}>
        All
      </button>
      {statuses.map((s) => (
        <button key={s} type="button" className="fchip" aria-pressed={value === s} onClick={() => onChange(s)}>
          {statusLabel(s)}
          {counts[s] ? <span>{counts[s]}</span> : null}
        </button>
      ))}
    </div>
  );
}

/**
 * One-click status: each status is a pill; choosing one saves immediately.
 * `onPick` returns a promise; the pill shows a spinner until it settles.
 */
export function StatusPills({ value, statuses, onPick, label = 'Status' }) {
  const [pending, setPending] = useState(null);
  async function pick(s) {
    if (s === value || pending) return;
    setPending(s);
    try {
      await onPick(s);
    } finally {
      setPending(null);
    }
  }
  return (
    <div className="status-pills" role="radiogroup" aria-label={label}>
      {statuses.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          className="spill"
          data-status={s}
          onClick={() => pick(s)}
        >
          {pending === s ? <Spinner size={13} /> : <i aria-hidden="true" />}
          {statusLabel(s)}
        </button>
      ))}
    </div>
  );
}

/**
 * Email-style split view: list on the left, the selected item on the right.
 * ↑/↓ move between items. On narrow screens the detail opens as a sheet.
 */
export function SplitInbox({ items, loading, error, onRetry, renderRow, renderDetail, empty, filters }) {
  const [selectedId, setSelectedId] = useState(null);
  const listRef = useRef(null);
  const selected = items?.find((i) => i._id === selectedId) || null;

  // Open the newest item automatically on wide screens.
  useEffect(() => {
    if (!items?.length) return;
    if (!selectedId || !items.some((i) => i._id === selectedId)) {
      setSelectedId(isWide() ? items[0]._id : null);
    }
  }, [items, selectedId]);

  // Arrow keys move through the list (when not typing in a field).
  useEffect(() => {
    const onKey = (e) => {
      if (!items?.length || isTyping(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'j' && e.key !== 'k') return;
      e.preventDefault();
      const idx = Math.max(0, items.findIndex((i) => i._id === selectedId));
      const next = e.key === 'ArrowDown' || e.key === 'j' ? Math.min(items.length - 1, idx + 1) : Math.max(0, idx - 1);
      setSelectedId(items[next]._id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [items, selectedId]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <>
      {filters}
      <ErrorNote error={error} onRetry={onRetry} />
      <div className={`split-inbox${selected ? ' has-selection' : ''}`}>
        <div className="inbox-list" role="list" ref={listRef}>
          {loading && <SkeletonList rows={5} />}
          {!loading && items?.length === 0 && (
            <div className="inbox-empty">
              <span className="empty-icon"><Inbox size={22} aria-hidden="true" /></span>
              <p>{empty}</p>
            </div>
          )}
          {items?.map((item) => (
            <button
              key={item._id}
              type="button"
              role="listitem"
              className="inbox-row"
              aria-current={item._id === selectedId}
              onClick={() => setSelectedId(item._id)}
            >
              {renderRow(item)}
            </button>
          ))}
          {items?.length > 1 && <p className="kbd-hint"><kbd>↑</kbd><kbd>↓</kbd> to move between items</p>}
        </div>
        <section className="inbox-detail" aria-label="Selected item">
          {selected ? (
            <div className="detail-enter" key={selected._id}>
              <button type="button" className="icon-btn detail-close" aria-label="Back to the list" onClick={() => setSelectedId(null)}>
                <X size={18} />
              </button>
              {renderDetail(selected, () => setSelectedId(null))}
            </div>
          ) : (
            !loading && items?.length > 0 && (
              <div className="inbox-empty">
                <span className="empty-icon"><Mail size={22} aria-hidden="true" /></span>
                <p>Choose an item on the left to read it.</p>
              </div>
            )
          )}
        </section>
      </div>
    </>
  );
}

export function RowSummary({ who, title, preview, when, status, unread }) {
  return (
    <>
      <span className="avatar" aria-hidden="true">{initials(who)}</span>
      <span className="row-main">
        <span className="row-top">
          <strong className={unread ? 'unread' : ''}>{who}</strong>
        </span>
        <span className="row-title">{title}</span>
        {preview && <span className="row-preview">{preview}</span>}
        <span className="row-foot">
          {status && <Status value={status} />}
          <time>{when}</time>
        </span>
      </span>
    </>
  );
}

function countBy(list, key) {
  return (list || []).reduce((acc, i) => ({ ...acc, [i[key]]: (acc[i[key]] || 0) + 1 }), {});
}

/** Note field with its own save button (Ctrl/⌘ + S also saves). */
function NoteForm({ label, hint, initial, placeholder, onSave }) {
  const [value, setValue] = useState(initial || '');
  const [busy, setBusy] = useState(false);
  const dirty = value !== (initial || '');

  async function save(e) {
    e?.preventDefault();
    if (!dirty || busy) return;
    setBusy(true);
    try {
      await onSave(value);
    } finally {
      setBusy(false);
    }
  }
  useShortcut('s', () => save(), dirty);

  return (
    <form className="form" onSubmit={save}>
      <Field label={label} hint={hint}>
        <textarea rows={3} value={value} placeholder={placeholder} onChange={(e) => setValue(e.target.value)} />
      </Field>
      <div className="btn-row">
        <button className="btn" disabled={!dirty || busy}>
          {busy && <Spinner size={15} />} {busy ? 'Saving…' : 'Save note'}
        </button>
        {dirty && !busy && <span className="muted small">Unsaved changes. Ctrl + S saves.</span>}
      </div>
    </form>
  );
}

/* ---------- Enquiries (design / quote / advertising / contact) ---------- */
function EnquiryDetail({ item, onChanged, onDeleted }) {
  const toast = useToast();
  const confirm = useConfirm();

  async function patch(body, message) {
    try {
      const saved = await api(`/enquiries/${item._id}`, { method: 'PATCH', body });
      onChanged(saved);
      toast({ message });
    } catch (err) {
      toast({ message: err.message });
    }
  }

  async function remove() {
    const ok = await confirm({
      title: 'Delete this request?',
      message: `“${item.subject}” from ${item.name} will be removed for good.`,
      confirmLabel: 'Delete request',
      tone: 'danger',
    });
    if (!ok) return;
    await api(`/enquiries/${item._id}`, { method: 'DELETE' });
    onDeleted(item);
    toast({ message: 'Request deleted.' });
  }

  return (
    <article className="detail">
      <header className="detail-head">
        <span className="avatar avatar-lg" aria-hidden="true">{initials(item.name)}</span>
        <div>
          <h2>{item.subject}</h2>
          <p className="muted">
            {item.name}, {formatDateTime(item.createdAt)}
            {item.user ? '' : ' (guest)'}
          </p>
        </div>
        <button type="button" className="icon-btn danger" onClick={remove} aria-label="Delete request" title="Delete request">
          <Trash2 size={16} />
        </button>
      </header>

      <StatusPills
        value={item.status}
        statuses={ENQUIRY_STATUSES}
        onPick={(status) => patch({ status }, `Marked as ${statusLabel(status).toLowerCase()}.`)}
      />

      <div className="detail-actions">
        <a className="btn btn-small" href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}>
          <Mail size={15} aria-hidden="true" /> Reply by email
        </a>
        {item.phone && (
          <a className="btn btn-ghost btn-small" href={`tel:${item.phone.replace(/\s/g, '')}`}>
            <Phone size={15} aria-hidden="true" /> Call
          </a>
        )}
      </div>

      <div className="message">{item.message}</div>

      <Details
        rows={[
          ['Email', item.email],
          ['Phone', item.phone],
          ['Budget', item.budget],
          ['Product', item.product?.title],
          ['Service', item.service?.title],
        ]}
      />

      {item.referenceImages?.length > 0 && (
        <div className="thumbs" style={{ marginBottom: 'var(--space-5)' }}>
          {item.referenceImages.map((src) => (
            <a className="thumb" key={src} href={src} target="_blank" rel="noreferrer">
              <img src={src} alt="Reference" />
            </a>
          ))}
        </div>
      )}

      <div className="detail-form">
        <NoteForm
          label="Reply shown to the customer"
          hint="optional, visible on their page"
          initial={item.adminNote}
          onSave={(adminNote) => patch({ adminNote }, 'Reply saved. The customer can see it on their page.')}
        />
      </div>
    </article>
  );
}

const ENQUIRY_ICONS = { design: PenTool, quote: MessageSquareQuote, advertising: Megaphone, contact: Mail };

export function EnquiryInbox({ type, title, lede }) {
  const [status, setStatus] = useState('');
  const { refresh } = useAdminStats();
  const all = useApi(`/enquiries?type=${type}`);
  const items = (all.data || []).filter((e) => !status || e.status === status);

  return (
    <>
      <AdminHead icon={ENQUIRY_ICONS[type]} title={title} lede={lede} />
      <SplitInbox
        items={all.data ? items : null}
        loading={all.loading}
        error={all.error}
        onRetry={all.reload}
        empty={status ? `No ${statusLabel(status).toLowerCase()} requests.` : 'No requests yet. New ones from the site will appear here.'}
        filters={<FilterChips value={status} onChange={setStatus} statuses={ENQUIRY_STATUSES} counts={countBy(all.data, 'status')} />}
        renderRow={(e) => (
          <RowSummary
            who={e.name}
            title={e.subject}
            preview={e.message}
            when={formatDate(e.createdAt)}
            status={e.status}
            unread={e.status === 'new'}
          />
        )}
        renderDetail={(e, close) => (
          <EnquiryDetail
            item={e}
            onChanged={(saved) => {
              all.setData((list) => list.map((r) => (r._id === saved._id ? saved : r)));
              refresh();
            }}
            onDeleted={(gone) => {
              all.setData((list) => list.filter((r) => r._id !== gone._id));
              refresh();
              close();
            }}
          />
        )}
      />
    </>
  );
}

/* ---------- Orders ---------- */
function OrderDetail({ item, onChanged }) {
  const toast = useToast();

  async function patch(body, message) {
    try {
      onChanged(await api(`/orders/${item._id}`, { method: 'PATCH', body }));
      toast({ message });
    } catch (err) {
      toast({ message: err.message });
    }
  }

  const who = item.user?.name || 'Deleted user';
  return (
    <article className="detail">
      <header className="detail-head">
        <span className="avatar avatar-lg" aria-hidden="true">{initials(who)}</span>
        <div>
          <h2>Order from {who}</h2>
          <p className="muted">Placed {formatDateTime(item.createdAt)}</p>
        </div>
      </header>

      <StatusPills
        label="Order status"
        value={item.status}
        statuses={ORDER_STATUSES}
        onPick={(status) => patch({ status }, `Order marked as ${statusLabel(status).toLowerCase()}.`)}
      />

      {item.user && (
        <div className="detail-actions">
          <a className="btn btn-small" href={`mailto:${item.user.email}?subject=${encodeURIComponent('Your order')}`}>
            <Mail size={15} aria-hidden="true" /> Email the customer
          </a>
          {item.user.phone && (
            <a className="btn btn-ghost btn-small" href={`tel:${item.user.phone.replace(/\s/g, '')}`}>
              <Phone size={15} aria-hidden="true" /> Call
            </a>
          )}
        </div>
      )}

      <div className="receipt">
        {item.items.map((i) => (
          <div className="receipt-line" key={i.product}>
            <span>
              <strong>{i.title}</strong>
              <small>{i.qty} × {formatPrice(i.price)}</small>
            </span>
            <span>{formatPrice(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="receipt-total">
          <span>Total</span>
          <span>{formatPrice(item.total)}</span>
        </div>
      </div>
      {item.note && <div className="message">{item.note}</div>}

      <div className="detail-form">
        <Field label="Payment" hint="set by hand until online payment is live">
          <select
            value={item.paymentStatus}
            onChange={(e) => patch({ paymentStatus: e.target.value }, `Payment marked as ${statusLabel(e.target.value).toLowerCase()}.`)}
          >
            {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </Field>
        <div style={{ height: 'var(--space-4)' }} />
        <NoteForm
          label="Internal note"
          hint="only admins see this"
          initial={item.adminNote}
          onSave={(adminNote) => patch({ adminNote }, 'Note saved.')}
        />
      </div>
    </article>
  );
}

export function OrdersAdmin() {
  const [status, setStatus] = useState('');
  const { refresh } = useAdminStats();
  const all = useApi('/orders');
  const items = (all.data || []).filter((o) => !status || o.status === status);

  return (
    <>
      <AdminHead
        icon={ShoppingCart}
        title="Orders"
        lede="Orders placed from the basket. Online payment isn’t live yet, so confirm each order and arrange payment with the customer."
      />
      <SplitInbox
        items={all.data ? items : null}
        loading={all.loading}
        error={all.error}
        onRetry={all.reload}
        empty={status ? `No ${statusLabel(status).toLowerCase()} orders.` : 'No orders yet.'}
        filters={<FilterChips value={status} onChange={setStatus} statuses={ORDER_STATUSES} counts={countBy(all.data, 'status')} />}
        renderRow={(o) => (
          <RowSummary
            who={o.user?.name || 'Deleted user'}
            title={formatPrice(o.total)}
            preview={o.items.map((i) => `${i.qty} × ${i.title}`).join(', ')}
            when={formatDate(o.createdAt)}
            status={o.status}
            unread={o.status === 'awaiting-payment'}
          />
        )}
        renderDetail={(o) => (
          <OrderDetail
            item={o}
            onChanged={(saved) => {
              all.setData((list) => list.map((r) => (r._id === saved._id ? saved : r)));
              refresh();
            }}
          />
        )}
      />
    </>
  );
}
