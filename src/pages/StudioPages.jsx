// YouTube, Advertising and Room sharing helper pages.
import { Link } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageHead, Planned } from '../components/ui.jsx';
import { Broadcast, FilmStrip, FloorPlan } from '../components/StudioScenes.jsx';

export function YouTube() {
  const settings = useSettings();
  const feed = useApi('/youtube/videos');
  const channel = settings.youtube.channelUrl;

  return (
    <div className="page">
      <PageHead
        tag="YouTube"
        scene={<FilmStrip />}
        title="Watch us make things"
        lede="Candle pours, shoe painting, knitting and the software side of the studio, on our YouTube channel."
      >
        {channel ? (
          <a className="btn btn-light" href={channel} target="_blank" rel="noreferrer">Open our YouTube channel</a>
        ) : (
          <p className="muted">Our channel link will appear here soon.</p>
        )}
      </PageHead>

      {feed.data?.live && feed.data.videos.length > 0 ? (
        <div className="product-grid">
          {feed.data.videos.map((v) => (
            <a key={v.videoId} href={v.url} target="_blank" rel="noreferrer" className="product">
              <div className="product-media" style={{ aspectRatio: '16 / 9' }}>
                <img src={v.thumbnailUrl} alt="" loading="lazy" />
              </div>
              <p className="product-title">{v.title}</p>
            </a>
          ))}
        </div>
      ) : (
        <Planned title="Latest videos on this page: coming soon">
          <p>For now, the button above takes you straight to the channel. Soon, new uploads will show up here automatically.</p>
        </Planned>
      )}
    </div>
  );
}

export function Advertise() {
  const settings = useSettings();
  return (
    <div className="page">
      <PageHead
        tag="Advertising"
        scene={<Broadcast />}
        title="Advertise your app with us"
        lede={
          settings.advertisingIntro ||
          'We feature apps and small businesses on our channel and site. Tell us about your app and we’ll suggest a plan.'
        }
      />
      <div className="split">
        <div className="stitched">
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>Send us your app</h2>
          <EnquiryForm
            type="advertising"
            submitLabel="Send advertising request"
            subjectLabel="App or business name"
            subjectPlaceholder="e.g. Pocket Planner for iOS"
            messageLabel="What should people know about it?"
            messagePlaceholder="Who it’s for, a link, and what you’d like from us."
            showBudget
          />
        </div>
        <div>
          <h2 style={{ fontSize: 'var(--fs-lg)' }}>Rather talk first?</h2>
          <p>Contact us directly, or request a meeting and we’ll call you at a time that suits you.</p>
          <ul className="list-plain" style={{ display: 'grid', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
            {settings.contactEmail && (
              <li>
                Email: <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
              </li>
            )}
            {settings.contactPhone && (
              <li>
                Phone: <a href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}>{settings.contactPhone}</a>
              </li>
            )}
          </ul>
          <Link to="/meetings?topic=advertising" className="btn btn-ghost">Request a meeting</Link>
        </div>
      </div>
    </div>
  );
}

export function RoomSharing() {
  const { roomSharing } = useSettings();
  return (
    <div className="page">
      <PageHead
        tag="Studio tool"
        scene={<FloorPlan />}
        title="Room sharing helper"
        lede="Our room sharing helper is a separate service we’re building. You’ll open it from this page."
      >
        {roomSharing.enabled && roomSharing.url && (
          <a className="btn btn-light" href={roomSharing.url} target="_blank" rel="noreferrer">Open the room sharing helper</a>
        )}
      </PageHead>
      {!(roomSharing.enabled && roomSharing.url) && (
        <Planned title="Coming soon">
          <p>
            The room sharing helper is a separate service and isn’t open yet. When it launches, you’ll be able to open
            it from this page.
          </p>
        </Planned>
      )}
    </div>
  );
}
