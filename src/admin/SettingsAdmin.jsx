import { useEffect, useState } from 'react';
import { House, Settings, Youtube } from 'lucide-react';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Spinner, Switch, useShortcut } from './Feedback.jsx';
import { Field, Loading, Planned } from '../components/ui.jsx';
import { AdminHead } from './AdminLayout.jsx';

// Loads the full settings document and saves partial updates.
function useSettingsForm() {
  const [settings, setSettings] = useState(null);
  const [state, setState] = useState({ busy: false, error: null, saved: false });
  const toast = useToast();

  useEffect(() => {
    api('/settings/admin').then(setSettings).catch((err) => setState((s) => ({ ...s, error: err.message })));
  }, []);

  const update = (path, value) =>
    setSettings((s) => {
      const [a, b] = path.split('.');
      return b ? { ...s, [a]: { ...s[a], [b]: value } } : { ...s, [a]: value };
    });

  async function save(e) {
    e?.preventDefault();
    setState({ busy: true, error: null, saved: false });
    try {
      setSettings(await api('/settings', { method: 'PUT', body: settings }));
      setState({ busy: false, error: null, saved: false });
      toast({ message: 'Settings saved. The site shows the changes right away.' });
    } catch (err) {
      setState({ busy: false, error: err.message, saved: false });
    }
  }

  useShortcut('s', () => settings && save());
  return { settings, update, save, state };
}

function SaveBar({ state }) {
  return (
    <div className="btn-row">
      <button className="btn" disabled={state.busy}>
        {state.busy && <Spinner size={15} />} {state.busy ? 'Saving…' : 'Save settings'}
      </button>
      <span className="muted small">Ctrl + S saves</span>
    </div>
  );
}

export function SettingsAdmin() {
  const { settings, update, save, state } = useSettingsForm();
  if (!settings) return state.error ? <div className="alert">{state.error}</div> : <Loading />;

  return (
    <>
      <AdminHead icon={Settings} title="Settings" lede="Contact details and text shown across the site." />
      <form className="form" onSubmit={save}>
        {state.error && <div className="alert" role="alert">{state.error}</div>}
        <div className="panel">
          <h2>Contact</h2>
          <div className="form-grid">
            <Field label="Email">
              <input type="email" value={settings.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} />
            </Field>
            <Field label="Phone">
              <input type="tel" value={settings.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} />
            </Field>
          </div>
        </div>
        <div className="panel">
          <h2>Advertising page</h2>
          <Field label="Introduction" hint="shown at the top of the Advertise page">
            <textarea value={settings.advertisingIntro} onChange={(e) => update('advertisingIntro', e.target.value)} />
          </Field>
        </div>
        <div className="panel">
          <h2>Meetings</h2>
          <div className="switch-row">
            <span>In-app video and audio calls</span>
            <Switch checked={settings.meetings.callsEnabled} onChange={(v) => update('meetings.callsEnabled', v)} label="In-app video and audio calls" />
          </div>
          <p className="muted" style={{ marginTop: 'var(--space-2)' }}>
            When this is off, customers can still request meetings, but the Join and Start call buttons are hidden.
          </p>
        </div>
        <SaveBar state={state} />
      </form>
    </>
  );
}

export function YouTubeAdmin() {
  const { settings, update, save, state } = useSettingsForm();
  if (!settings) return state.error ? <div className="alert">{state.error}</div> : <Loading />;

  return (
    <>
      <AdminHead icon={Youtube} title="YouTube" lede="The YouTube page sends visitors to your channel." />
      <form className="form" onSubmit={save}>
        {state.error && <div className="alert" role="alert">{state.error}</div>}
        <div className="panel">
          <h2>Channel</h2>
          <Field label="Channel link" hint="e.g. https://www.youtube.com/@yourstudio">
            <input type="url" value={settings.youtube.channelUrl} onChange={(e) => update('youtube.channelUrl', e.target.value)} />
          </Field>
          <Field label="Channel ID" hint="starts with UC, needed for the video feed later">
            <input value={settings.youtube.channelId} onChange={(e) => update('youtube.channelId', e.target.value)} />
          </Field>
        </div>
        <SaveBar state={state} />
      </form>
      <div style={{ marginTop: 'var(--space-6)' }}>
        <Planned title="Planned: show your latest videos on the site">
          <p>New uploads will appear on the YouTube page automatically, without adding them by hand.</p>
          <ol className="integration-steps">
            <li>Create a YouTube Data API key in Google Cloud and add it as <code>YOUTUBE_API_KEY</code> in the server .env.</li>
            <li>Implement <code>getLatestVideos</code> in <code>server/src/integrations/youtube.js</code> and cache results for 15 minutes.</li>
            <li>Add a “Show latest videos” switch here. The page already renders the feed once it returns videos.</li>
          </ol>
        </Planned>
      </div>
    </>
  );
}

export function RoomSharingAdmin() {
  const { settings, update, save, state } = useSettingsForm();
  if (!settings) return state.error ? <div className="alert">{state.error}</div> : <Loading />;

  return (
    <>
      <AdminHead icon={House} title="Room sharing helper" lede="A separate service. This site links to it from the Room sharing page." />
      <form className="form" onSubmit={save}>
        {state.error && <div className="alert" role="alert">{state.error}</div>}
        <div className="panel">
          <Field label="Helper URL">
            <input type="url" value={settings.roomSharing.url} onChange={(e) => update('roomSharing.url', e.target.value)} placeholder="https://" />
          </Field>
          <div className="switch-row" style={{ marginTop: 'var(--space-3)' }}>
            <span>Show the “Open” button to visitors</span>
            <Switch checked={settings.roomSharing.enabled} onChange={(v) => update('roomSharing.enabled', v)} label="Show the Open button to visitors" />
          </div>
          <p className="muted" style={{ marginTop: 'var(--space-2)' }}>
            While this is off, visitors see a “Coming soon” notice.
          </p>
        </div>
        <SaveBar state={state} />
      </form>
      <div style={{ marginTop: 'var(--space-6)' }}>
        <Planned title="Planned: build the helper">
          <ol className="integration-steps">
            <li>Build the room sharing helper as its own app and deploy it.</li>
            <li>Paste its URL above and switch on the button.</li>
            <li>Optional: single sign-on, so signed-in users arrive already signed in (see <code>server/src/integrations/roomSharing.js</code>).</li>
          </ol>
        </Planned>
      </div>
    </>
  );
}
