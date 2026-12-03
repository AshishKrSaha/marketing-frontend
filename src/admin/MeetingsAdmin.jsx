import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, Mail, Plus, Video } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { formatDate, formatDateTime, statusLabel, toLocalInput } from '../lib/format.js';
import { MEETING_STATUSES, MEETING_TOPICS } from '../lib/constants.js';
import { Field, Status } from '../components/ui.jsx';
import { AdminHead, initials } from './AdminLayout.jsx';
import { Details, Drawer, FilterChips, RowSummary, SplitInbox } from './Inbox.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAdminStats } from './AdminData.jsx';
import { Spinner, useShortcut } from './Feedback.jsx';

const topicLabel = (v) => MEETING_TOPICS.find((t) => t.value === v)?.label || v;

function MeetingDetail({ item, onSaved }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    status: item.status,
    scheduledFor: toLocalInput(item.scheduledFor),
    adminNote: item.adminNote || '',
  });
  const [state, setState] = useState({ busy: false, error: null, info: null, saved: false });

  async function save(e) {
    e?.preventDefault();
    setState({ busy: true, error: null, info: null, saved: false });
    try {
      const body = { ...form, scheduledFor: form.scheduledFor ? new Date(form.scheduledFor).toISOString() : null };
      const saved = await api(`/meetings/${item._id}`, { method: 'PATCH', body });
      onSaved(saved);
      setState({ busy: false, error: null, info: null, saved: false });
      toast({ message: saved.status === 'scheduled' ? `Meeting scheduled for ${formatDateTime(saved.scheduledFor)}.` : 'Meeting updated.' });
    } catch (err) {
      setState({ busy: false, error: err.message, info: null, saved: false });
    }
  }

  function startCall() {
    navigate(`/call/${item._id}`);
  }

  useShortcut('s', () => save());

  const who = item.user?.name || 'Deleted user';
  const origin = item.initiatedBy === 'admin' ? 'invited by you' : `requested ${formatDateTime(item.createdAt)}`;

  return (
    <article className="detail">
      <header className="detail-head">
        <span className="avatar avatar-lg" aria-hidden="true">{initials(who)}</span>
        <div>
          <h2>{item.subject}</h2>
          <p className="muted">
            {item.mode === 'video' ? 'Video' : 'Audio'} call with {who}, {origin}
          </p>
        </div>
        <Status value={item.status} />
      </header>

      <div className="detail-actions">
        <button type="button" className="btn btn-small" onClick={startCall} disabled={state.busy}>
          <Video size={15} aria-hidden="true" /> {item.call?.startedAt && !item.call?.endedAt ? 'Join the call' : `Start ${item.mode} call`}
        </button>
        {item.user && (
          <a className="btn btn-ghost btn-small" href={`mailto:${item.user.email}?subject=${encodeURIComponent(item.subject)}`}>
            <Mail size={15} aria-hidden="true" /> Email
          </a>
        )}
      </div>
      {state.info && (
        <div className="planned compact">
          <p>{state.info}</p>
        </div>
      )}

      <div className="when-card">
        <CalendarClock size={20} aria-hidden="true" />
        <div>
          <strong>{item.scheduledFor ? formatDateTime(item.scheduledFor) : 'No time set yet'}</strong>
          <small>
            {item.preferredTimes?.length
              ? `Suits them: ${item.preferredTimes.map(formatDateTime).join(', ')}`
              : 'They didn’t suggest a time.'}
          </small>
        </div>
      </div>

      {item.message && <div className="message">{item.message}</div>}

      <Details
        rows={[
          ['Email', item.user?.email],
          ['Phone', item.user?.phone],
          ['About', topicLabel(item.topic)],
        ]}
      />

      <form className="form detail-form" onSubmit={save}>
        {state.error && <div className="alert" role="alert">{state.error}</div>}
        <div className="form-grid">
          <Field label="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {MEETING_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
            </select>
          </Field>
          <Field label="Date and time">
            <input type="datetime-local" value={form.scheduledFor} onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })} />
          </Field>
        </div>
        <Field label="Note to the customer" hint="shown on their meetings page">
          <textarea
            rows={3}
            value={form.adminNote}
            onChange={(e) => setForm({ ...form, adminNote: e.target.value })}
            placeholder="e.g. We’ll send a meeting link by email."
          />
        </Field>
        <div className="btn-row">
          <button className="btn" disabled={state.busy}>
            {state.busy && <Spinner size={15} />} Save changes
          </button>
          <span className="muted small">Ctrl + S saves</span>
        </div>
      </form>
    </article>
  );
}

function InviteDrawer({ onClose, onCreated }) {
  const users = useApi('/users');
  const [form, setForm] = useState({ user: '', subject: '', mode: 'video', topic: 'general', scheduledFor: '', message: '' });
  const [state, setState] = useState({ busy: false, error: null, fields: {} });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, error: null, fields: {} });
    try {
      const body = { ...form, scheduledFor: form.scheduledFor ? new Date(form.scheduledFor).toISOString() : '' };
      onCreated(await api('/meetings/invite', { method: 'POST', body }));
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {} });
    }
  }

  return (
    <Drawer title="Invite someone to a call" onClose={onClose}>
      <p className="muted">They’ll see the invitation on their meetings page and can accept or decline.</p>
      <form className="form" onSubmit={submit}>
        {state.error && <div className="alert" role="alert">{state.error}</div>}
        <Field label="Who">
          <select value={form.user} onChange={set('user')} required>
            <option value="">Choose a person</option>
            {users.data?.map((u) => (
              <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
            ))}
          </select>
        </Field>
        <Field label="Subject" error={state.fields.subject}>
          <input value={form.subject} onChange={set('subject')} required />
        </Field>
        <div className="form-grid">
          <Field label="Call type">
            <select value={form.mode} onChange={set('mode')}>
              <option value="video">Video</option>
              <option value="audio">Audio</option>
            </select>
          </Field>
          <Field label="About">
            <select value={form.topic} onChange={set('topic')}>
              {MEETING_TOPICS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Date and time">
          <input type="datetime-local" value={form.scheduledFor} onChange={set('scheduledFor')} required />
        </Field>
        <Field label="Message" hint="optional">
          <textarea value={form.message} onChange={set('message')} />
        </Field>
        <div className="drawer-foot">
          <button className="btn" disabled={state.busy}>
            {state.busy && <Spinner size={15} />} Send invitation
          </button>
        </div>
      </form>
    </Drawer>
  );
}

export default function MeetingsAdmin() {
  const [status, setStatus] = useState('');
  const all = useApi('/meetings');
  const { refresh } = useAdminStats();
  const toast = useToast();
  const [inviting, setInviting] = useState(false);
  const items = (all.data || []).filter((m) => !status || m.status === status);
  const counts = (all.data || []).reduce((acc, m) => ({ ...acc, [m.status]: (acc[m.status] || 0) + 1 }), {});

  return (
    <>
      <AdminHead icon={Video} title="Meetings" lede="Video and audio call requests. Customers give a subject; you set the time.">
        <button type="button" className="btn" onClick={() => setInviting(true)}>
          <Plus size={16} aria-hidden="true" /> Invite someone
        </button>
      </AdminHead>


      <SplitInbox
        items={all.data ? items : null}
        loading={all.loading}
        error={all.error}
        onRetry={all.reload}
        empty={status ? `No ${statusLabel(status).toLowerCase()} meetings.` : 'No meeting requests yet.'}
        filters={<FilterChips value={status} onChange={setStatus} statuses={MEETING_STATUSES} counts={counts} />}
        renderRow={(m) => (
          <RowSummary
            who={m.user?.name || 'Deleted user'}
            title={m.subject}
            preview={`${m.mode === 'video' ? 'Video' : 'Audio'} call, ${m.scheduledFor ? formatDateTime(m.scheduledFor) : 'time not set'}`}
            when={formatDate(m.createdAt)}
            status={m.status}
            unread={m.status === 'requested'}
          />
        )}
        renderDetail={(m) => (
          <MeetingDetail
            key={m._id}
            item={m}
            onSaved={(saved) => {
              all.setData((list) => list.map((r) => (r._id === saved._id ? saved : r)));
              refresh();
            }}
          />
        )}
      />

      {inviting && (
        <InviteDrawer
          onClose={() => setInviting(false)}
          onCreated={(m) => {
            all.setData((list) => [m, ...(list || [])]);
            setInviting(false);
            toast({ message: `Invitation sent to ${m.user?.name || 'them'}.` });
          }}
        />
      )}
    </>
  );
}
