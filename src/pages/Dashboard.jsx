import { Link } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { formatDate, formatDateTime, formatPrice } from '../lib/format.js';
import { ENQUIRY_TYPE_LABELS, INTEREST_OPTIONS, SECTIONS } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PostCard, ProductCard, ServiceGrid, Status } from '../components/ui.jsx';

function ShopFeed({ section }) {
  const meta = SECTIONS[section];
  const products = useApi(`/products?section=${section}&limit=8`);
  const posts = useApi(`/posts?section=${section}&limit=3`);
  return (
    <>
      <div className="section-head">
        <div>
          <span className="tag">Picked for you</span>
          <h2>{meta.label}</h2>
        </div>
        <Link to={meta.path} className="btn">Browse all</Link>
      </div>
      <div className="product-grid">
        {products.data?.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
      <div className="request-strip" style={{ marginTop: 'var(--space-6)' }}>
        <div>
          <h2>Don’t see what you want?</h2>
          <p>We can make it for you, in your size and colours.</p>
        </div>
        <Link className="btn" to={`/request-design?section=${section}`}>Request a design</Link>
      </div>
      {posts.data?.length > 0 && (
        <div className="section">
          <div className="section-head">
            <div>
              <span className="tag">From the journal</span>
              <h2>Stories for you</h2>
            </div>
          </div>
          <div className="post-cards">
            {posts.data.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function SoftwareFeed() {
  const services = useApi('/services');
  const projects = useApi('/projects?featured=true');
  return (
    <>
      <div className="section-head">
        <div>
          <span className="tag">Picked for you</span>
          <h2>Software we can build for you</h2>
        </div>
        <Link to="/software#quote" className="btn">Get a quote</Link>
      </div>
      {services.data && <ServiceGrid services={services.data} limit={6} />}
      {projects.data?.length > 0 && (
        <div className="section">
          <div className="section-head">
            <div>
              <span className="tag">Our work</span>
              <h2>Recent projects</h2>
            </div>
            <Link to="/meetings?topic=software" className="btn btn-ghost">Book a call</Link>
          </div>
          <div className="project-list">
            {projects.data.map((p) => (
              <Link to={`/software/projects/${p.slug}`} className="project-item" key={p._id}>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Activity() {
  const enquiries = useApi('/enquiries/mine');
  const orders = useApi('/orders/mine');
  const meetings = useApi('/meetings/mine');

  const empty = [enquiries, orders, meetings].every((r) => r.data?.length === 0);
  if (empty) {
    return <p className="muted">Nothing yet. Orders, requests and meetings you start will show up here.</p>;
  }

  return (
    <div className="activity">
      {orders.data?.map((o) => (
        <div className="activity-row" key={o._id}>
          <div>
            <strong>Order of {o.items.reduce((n, i) => n + i.qty, 0)} item(s), {formatPrice(o.total)}</strong>
            <div className="when">{formatDate(o.createdAt)}</div>
          </div>
          <Status value={o.status} />
        </div>
      ))}
      {enquiries.data?.map((e) => (
        <div className="activity-row" key={e._id}>
          <div>
            <strong>{e.subject}</strong>
            <div className="when">
              {ENQUIRY_TYPE_LABELS[e.type]}, sent {formatDate(e.createdAt)}
            </div>
            {e.adminNote && <div className="when">Reply: {e.adminNote}</div>}
          </div>
          <Status value={e.status} />
        </div>
      ))}
      {meetings.data?.map((m) => (
        <div className="activity-row" key={m._id}>
          <div>
            <strong>Meeting: {m.subject}</strong>
            <div className="when">{m.scheduledFor ? formatDateTime(m.scheduledFor) : 'Time to be confirmed'}</div>
          </div>
          <Link to="/meetings"><Status value={m.status} /></Link>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { user, updateMe, logout } = useAuth();
  const interest = user.interest || 'crafts';

  return (
    <div className="page" data-dye={SECTIONS[interest].dye}>
      <header className="page-head" data-dye={SECTIONS[interest].dye}>
        <span className="tag">Your page</span>
        <h1>Hello, {user.name.split(' ')[0]}</h1>
        <div className="btn-row">
          <span className="muted">Show me first:</span>
          <div className="interest-switch" role="group" aria-label="Show me first">
            {INTEREST_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                className="chip"
                aria-pressed={interest === o.value}
                onClick={() => updateMe({ interest: o.value })}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section>{interest === 'it' ? <SoftwareFeed /> : <ShopFeed section={interest} />}</section>

      <section className="section">
        <div className="split">
          <div>
            <h2>Your activity</h2>
            <Activity />
          </div>
          <div>
            <h2>Account</h2>
            <p>
              {user.name}
              <br />
              <span className="muted">{user.email}</span>
            </p>
            <div className="btn-row">
              <Link to="/meetings" className="btn btn-ghost">Book a call</Link>
              <button type="button" className="btn btn-quiet" onClick={logout}>Sign out</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
