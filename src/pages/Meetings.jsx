import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Phone, Video } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { formatDateTime } from '../lib/format.js';
import { MEETING_TOPICS } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useSocket } from '../context/RealtimeContext.jsx';
import { Empty, ErrorNote, Field, Loading, PageHead, Planned, Status } from '../components/ui.jsx';
import { CallCard } from '../components/StudioScenes.jsx';

function RequestForm({ onCreated }) {
  const [params] = useSearchParams();
  const initialTopic = MEETING_TOPICS.some((t) => t.value === params.get('topic')) ? params.get('topic') : 'general';
  const [form, setForm] = useState({ subject: '', mode: 'video', topic: initialTopic, message: '', times: ['', '', ''] });
  const [state, setState] = useState({ sending: false, error: null, fields: {} });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setState({ sending: true, error: null, fields: {} });
    try {
      const meeting = await api('/meetings', {
        method: 'POST',
        body: {
          subject: form.subject,
          mode: form.mode,
          topic: form.topic,
          message: form.message,
          preferredTimes: form.times.filter(Boolean).map((t) => new Date(t).toISOString()),
        },
      });
      setForm((f) => ({ ...f, subject: '', message: '', times: ['', '', ''] }));
      setState({ sending: false, error: null, fields: {}, sent: true });
      onCreated(meeting);
    } catch (err) {
      setState({ sending: false, error: err.message, fields: err.fields || {} });
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {state.error && <div className="alert" role="alert">{state.error}</div>}
      {state.sent && (
        <div className="alert success" role="status">
          Meeting requested. We’ll confirm a time shortly.
        </div>
      )}
      <Field label="Subject" error={state.fields.subject}>
        <input value={form.subject} onChange={set('subject')} required placeholder="e.g. Advertising my fitness app" />
      </Field>
      <div className="form-grid">
        <Field label="About">
          <select value={form.topic} onChange={set('topic')}>
            {MEETING_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </Field>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Call type</legend>
          <div className="btn-row" style={{ minHeight: '2.75rem' }}>
            {['video', 'audio'].map((m) => (
              <label className="check" key={m}>
                <input type="radio" name="mode" value={m} checked={form.mode === m} onChange={set('mode')} />
                {m === 'video' ? 'Video' : 'Audio only'}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend>
          Times that suit you <span className="hint">(up to three, optional)</span>
        </legend>
        <div className="form-grid">
          {form.times.map((t, i) => (
            <input
              key={i}
              type="datetime-local"
              aria-label={`Preferred time ${i + 1}`}
              value={t}
              onChange={(e) => setForm((f) => ({ ...f, times: f.times.map((x, j) => (j === i ? e.target.value : x)) }))}
            />
          ))}
        </div>
      </fieldset>
      <Field label="Anything we should prepare?" hint="optional">
        <textarea value={form.message} onChange={set('message')} />
      </Field>
      <div>
        <button className="btn" disabled={state.sending}>{state.sending ? 'Sending…' : 'Request meeting'}</button>
      </div>
    </form>
  );
}

function MeetingRow({ meeting, onChange, callsEnabled }) {
  const live = Boolean(meeting.call?.startedAt && !meeting.call?.endedAt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function act(action) {
    setBusy(true);
    setError(null);
    try {
      onChange(await api(`/meetings/mine/${meeting._id}`, { method: 'PATCH', body: { action } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="activity-row">
      <div>
        <strong>{meeting.subject}</strong>
        <div className="when">
          {meeting.mode === 'video' ? 'Video call' : 'Audio call'}
          {meeting.scheduledFor ? `, ${formatDateTime(meeting.scheduledFor)}` : ', time to be confirmed'}
          {meeting.initiatedBy === 'admin' && ', invited by us'}
        </div>
        {meeting.adminNote && <div className="when">Note from us: {meeting.adminNote}</div>}
        {error && <div className="error" style={{ color: 'var(--madder)' }}>{error}</div>}
      </div>
      <div className="btn-row">
        <Status value={meeting.status} />
        {meeting.status === 'invited' && (
          <>
            <button type="button" className="btn btn-small" disabled={busy} onClick={() => act('accept')}>Accept</button>
            <button type="button" className="btn btn-ghost btn-small" disabled={busy} onClick={() => act('decline')}>Decline</button>
          </>
        )}
        {meeting.status === 'scheduled' && (
          <Link
            to={`/call/${meeting._id}`}
            className={`btn btn-small${live ? ' btn-live' : ''}`}
            aria-disabled={!callsEnabled}
            onClick={(e) => !callsEnabled && e.preventDefault()}
            title={callsEnabled ? undefined : 'In-app calls are switched off at the moment'}
          >
            {meeting.mode === 'video' ? <Video size={15} aria-hidden="true" /> : <Phone size={15} aria-hidden="true" />}
            {live ? 'Join now, they’re waiting' : 'Join call'}
          </Link>
        )}
        {['requested', 'scheduled'].includes(meeting.status) && (
          <button type="button" className="btn btn-quiet btn-small" disabled={busy} onClick={() => act('cancel')}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default function Meetings() {
  const { user, ready } = useAuth();
  const { meetings: meetingSettings } = useSettings();
  const mine = useApi(user ? '/meetings/mine' : null);
  const socket = useSocket();

  // Keep the list current when the studio starts or ends a call.
  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => mine.reload();
    socket.on('call:incoming', refresh);
    socket.on('call:ended', refresh);
    return () => {
      socket.off('call:incoming', refresh);
      socket.off('call:ended', refresh);
    };
  }, [socket, mine.reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const upsert = (m) =>
    mine.setData((list = []) => {
      const rest = (list || []).filter((x) => x._id !== m._id);
      return [m, ...rest].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });

  return (
    <div className="page">
      <PageHead
        tag="Video & audio calls"
        scene={<CallCard />}
        title="Book a call with us"
        lede="Ask for a video or audio call about advertising, a software project or a custom design. Add a subject so we can prepare."
      />

      {!meetingSettings.callsEnabled && (
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <Planned title="In-app calls are switched off">
            <p>You can still request a meeting. We’ll call or email you at the agreed time.</p>
          </Planned>
        </div>
      )}

      {!ready ? (
        <Loading />
      ) : !user ? (
        <Empty title="Sign in to request a meeting">
          <p>We link meetings to your account so you can see when they’re confirmed.</p>
          <div className="btn-row">
            <Link to="/login" state={{ from: '/meetings' }} className="btn">Sign in</Link>
            <Link to="/register" className="btn btn-ghost">Create an account</Link>
          </div>
        </Empty>
      ) : (
        <div className="split">
          <div className="stitched">
            <RequestForm onCreated={upsert} />
          </div>
          <div>
            <h2 style={{ fontSize: 'var(--fs-lg)' }}>Your meetings</h2>
            {mine.loading && <Loading />}
            <ErrorNote error={mine.error} onRetry={mine.reload} />
            {mine.data?.length === 0 && <p className="muted">No meetings yet. Requests you send will appear here.</p>}
            <div className="activity">
              {mine.data?.map((m) => (
                <MeetingRow key={m._id} meeting={m} onChange={upsert} callsEnabled={meetingSettings.callsEnabled} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
