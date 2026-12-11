import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Clapperboard as ClapperboardIcon,
  CreditCard,
  Flame,
  Footprints,
  Flower2,
  Layers,
  QrCode,
  RefreshCw,
  ShoppingBag,
  CalendarClock,
  CheckCircle2,
  Clock,
  Code2,
  Hammer,
  House,
  Megaphone,
  Mic,
  Palette,
  PhoneOff,
  Play,
  Ruler,
  Shirt,
  ThumbsUp,
  Video,
  Youtube,
} from 'lucide-react';
import { useApi } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';
import { BRAND } from '../lib/constants.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { PostCard, ProductCard, ServiceGrid, Status, Swatch } from '../components/ui.jsx';
import { CountUp, Marquee, ScrollStory, StitchLine } from '../components/Motion.jsx';
import { Hero, Showcase } from '../components/HeroLive.jsx';

const MARQUEE = [
  { icon: Flame, text: 'Hand-poured candles' },
  { icon: ShoppingBag, text: 'E-commerce shops' },
  { icon: Footprints, text: 'Painted sneakers' },
  { icon: Layers, text: 'Mini SaaS apps' },
  { icon: Shirt, text: 'Aran knitwear' },
  { icon: Bot, text: 'Rule-based chatbots' },
  { icon: Flower2, text: "Macramé wall hangings" },
  { icon: QrCode, text: 'Dynamic QR codes' },
  { icon: CreditCard, text: 'Payment integration' },
  { icon: ClapperboardIcon, text: 'Video editing' },
  { icon: RefreshCw, text: 'MERN rescues' },
];

const STORY_STEPS = [
  { title: 'Tell us the idea', text: 'Send a sketch, a photo or a short brief. We reply within two days.' },
  { title: 'We design and make it', text: 'You see progress photos or a staging link as it comes together.' },
  { title: 'Hold it, or launch it', text: 'Your piece is shipped to you, or your app goes live.' },
];

// A stack of real product thumbnails, overlapping like the logo's tiles.
function TileStack({ items = [], section, label }) {
  const tilts = ['-6deg', '3deg', '-2deg'];
  return (
    <div className="tile-stack" aria-hidden="true">
      {items.slice(0, 3).map((p, i) => (
        <span key={p._id} style={{ '--r': tilts[i] }}>
          {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <Swatch title={p.title} section={section} />}
        </span>
      ))}
      {label && <em>{label}</em>}
    </div>
  );
}

function Bento({ products = [], services = [] }) {
  const crafts = products.filter((p) => p.section === 'crafts');
  const clothes = products.filter((p) => p.section === 'clothes');
  return (
    <div className="bento">
      <Link to="/crafts" className="tile tile-wide tile-coral">
        <span className="tile-icon"><Palette size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>Arts &amp; crafts</h3>
        <p>Hand-poured candles, painted shoes and wall hangings, made in small batches.</p>
        <TileStack items={crafts} section="crafts" label={crafts.length ? `${crafts.length} pieces in the shop` : ''} />
      </Link>

      <Link to="/software" className="tile tile-wide tile-tall tile-dark">
        <span className="tile-icon"><Code2 size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>Software projects</h3>
        <p>Online shops, SaaS tools and chatbots, built for your business. Stalled MERN apps rescued.</p>
        <ul className="tile-list">
          {services.slice(0, 6).map((s) => (
            <li key={s._id}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {s.title}
              {s.startingPrice != null && <span className="price">from {formatPrice(s.startingPrice)}</span>}
            </li>
          ))}
        </ul>
        {services.length > 6 && <span className="tile-foot">See all {services.length} services</span>}
      </Link>

      <Link to="/clothes" className="tile tile-wide tile-violet">
        <span className="tile-icon"><Shirt size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>Clothes</h3>
        <p>Knitwear and printed tees. Made-to-order pieces are knitted to your measurements.</p>
        <TileStack items={clothes} section="clothes" label={clothes.length ? `${clothes.length} pieces in the shop` : ''} />
      </Link>

      <Link to="/youtube" className="tile">
        <span className="tile-icon" style={{ color: '#e0245e' }}><Youtube size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>YouTube</h3>
        <p>Watch our candles, shoes and apps being made.</p>
      </Link>

      <Link to="/advertise" className="tile">
        <span className="tile-icon" style={{ color: 'var(--blue-strong)' }}><Megaphone size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>Advertise your app</h3>
        <p>We feature apps and small businesses on our channel and site.</p>
      </Link>

      <Link to="/room-sharing" className="tile">
        <span className="tile-icon" style={{ color: 'var(--violet)' }}><House size={22} /></span>
        <span className="status" data-tone="wait">Coming soon</span>
        <h3>Room sharing helper</h3>
        <p>A separate tool we’re building. It will open from here.</p>
      </Link>

      <Link to="/request-design" className="tile tile-blue">
        <span className="tile-icon"><Ruler size={22} /></span>
        <ArrowUpRight className="tile-go" size={20} aria-hidden="true" />
        <h3>Request a design</h3>
        <p>Your size, your colours, your idea. We reply within two days.</p>
      </Link>
    </div>
  );
}

export default function Home() {
  const featured = useApi('/products?featured=true&limit=8');
  const carousel = useApi('/products?limit=8');
  const products = useApi('/products?limit=100');
  const services = useApi('/services');
  const projects = useApi('/projects');
  const posts = useApi('/posts?limit=3');

  const counts = {
    products: products.data?.length,
    services: services.data?.length,
    projects: projects.data?.length,
  };

  return (
    <>
      <Hero />
      <Showcase products={carousel.data} services={services.data} />

      <div className="page">
        <Marquee label="Made in our workshop and built in our studio" items={MARQUEE} />
      </div>

      <div className="page">
        <ScrollStory
          lines={['From a sketch on paper', 'to something you can hold or launch']}
          steps={STORY_STEPS}
        />
      </div>

      <section className="section page">
        <div className="section-head">
          <div>
            <span className="tag">One studio, three crafts</span>
            <h2>Everything we make, in one place</h2>
          </div>
        </div>
        <Bento products={products.data || []} services={services.data || []} />
      </section>

      {featured.data?.length > 0 && (
        <section className="section page">
          <div className="section-head">
            <div>
              <span className="tag">Shop the workshop</span>
              <h2>New pieces, made by hand</h2>
            </div>
            <Link to="/crafts" className="btn">Browse the shop</Link>
          </div>
          <div className="product-grid">
            {featured.data.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {services.data?.length > 0 && (
        <section className="section-alt page">
          <div className="section-head">
            <div>
              <span className="tag">What we build</span>
              <h2>We take your idea from first sketch to launched app</h2>
            </div>
            <Link to="/software#quote" className="btn">Get a quote</Link>
          </div>
          <ServiceGrid services={services.data} limit={6} />
        </section>
      )}

      <section className="section page">
        <span className="tag">Why work with us</span>
        <h2 style={{ maxWidth: '24ch', marginBottom: 'var(--space-7)' }}>
          Made by the people you talk to
        </h2>
        <div className="feature-grid">
          <div className="feature-cell">
            <Hammer size={20} aria-hidden="true" />
            <strong><CountUp value={counts.products} /></strong>
            <span>handmade pieces in the shop</span>
          </div>
          <div className="feature-cell">
            <Ruler size={20} aria-hidden="true" />
            <strong>Your size</strong>
            <span>made-to-order clothing and shoes</span>
          </div>
          <div className="feature-cell">
            <Code2 size={20} aria-hidden="true" />
            <strong><CountUp value={counts.services} /></strong>
            <span>software services on offer</span>
          </div>
          <div className="feature-cell">
            <CheckCircle2 size={20} aria-hidden="true" />
            <strong><CountUp value={counts.projects} /></strong>
            <span>software projects delivered</span>
          </div>
          <div className="feature-cell">
            <Clock size={20} aria-hidden="true" />
            <strong><CountUp value={2} suffix=" days" /></strong>
            <span>to reply to every request</span>
          </div>
        </div>
      </section>

      {posts.data?.length > 0 && (
        <section className="section page">
          <div className="section-head">
            <div>
              <span className="tag">From the journal</span>
              <h2>Stories from the workshop</h2>
            </div>
            <Link to="/journal" className="btn btn-ghost">All posts</Link>
          </div>
          <div className="post-cards">
            {posts.data.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        </section>
      )}

      <section className="cta-dark page">
        <StitchLine />
        <h2>Talk to us</h2>
        <p>Book a video or audio call about a custom design, a software project or advertising your app.</p>
        <div className="btn-row">
          <Link to="/meetings" className="btn">Book a call</Link>
          <Link to="/advertise" className="btn btn-ghost">Advertise with us</Link>
        </div>
      </section>
    </>
  );
}
