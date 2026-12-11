import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Clapperboard,
  Code2,
  CreditCard,
  DatabaseBackup,
  Flame,
  Footprints,
  Flower2,
  Layers,
  Palette,
  PenLine,
  QrCode,
  RefreshCw,
  Shirt,
  ShoppingBag,
} from 'lucide-react';
import { uploadImages } from '../lib/api.js';
import { formatDate, formatPrice, statusLabel } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

/* ---------- Page heading (blue band) ---------- */
export function PageHead({ title, lede, dye, tag, children, scene }) {
  const text = (
    <>
      {tag && (
        <span className="tag">
          {dye && <span className="tag-dot" />}
          {tag}
        </span>
      )}
      <h1>{title}</h1>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </>
  );
  if (!scene) {
    return (
      <header className="page-head" data-dye={dye}>
        {text}
      </header>
    );
  }
  return (
    <header className="page-head has-scene" data-dye={dye}>
      <div className="page-head-text">{text}</div>
      <div className="page-head-scene" aria-hidden="true">
        {scene}
      </div>
    </header>
  );
}

/* ---------- Loading / error / empty ---------- */
export function Loading({ label = 'Loading' }) {
  return (
    <p className="muted" role="status">
      {label}…
    </p>
  );
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="alert" role="alert">
      {error.message}{' '}
      {onRetry && (
        <button type="button" className="btn btn-quiet btn-small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}

/* ---------- Status pill ---------- */
const TONES = {
  new: 'new',
  requested: 'new',
  'awaiting-payment': 'wait',
  'in-review': 'wait',
  invited: 'wait',
  pending: 'wait',
  'not-integrated': 'wait',
  accepted: 'good',
  confirmed: 'good',
  scheduled: 'good',
  fulfilled: 'good',
  done: 'good',
  completed: 'good',
  paid: 'good',
  declined: 'off',
  cancelled: 'off',
  refunded: 'off',
};
export function Status({ value }) {
  return (
    <span className="status" data-tone={TONES[value]}>
      {statusLabel(value)}
    </span>
  );
}

/* ---------- Planned feature notice ---------- */
export function Planned({ title = 'Not live yet', children, steps }) {
  return (
    <aside className="planned">
      <h2>{title}</h2>
      {children}
      {steps && (
        <ul>
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
    </aside>
  );
}

/* ---------- Product visuals ---------- */
// Placeholder gradients follow the section accent: crafts coral, clothes violet, software blue.
const SWATCHES = {
  crafts: [
    'linear-gradient(135deg, #ff9a76, #e5562f)',
    'linear-gradient(135deg, #ffb48f, #ec6a5b)',
    'linear-gradient(135deg, #f78fa7, #e5484d)',
  ],
  clothes: [
    'linear-gradient(135deg, #a78bfa, #6d3fe6)',
    'linear-gradient(135deg, #c084fc, #8b3fe0)',
    'linear-gradient(135deg, #8f9bff, #5a3ad6)',
  ],
  software: [
    'linear-gradient(135deg, #5b9bff, #1d55e0)',
    'linear-gradient(135deg, #4cc3ff, #2255e9)',
  ],
};
const SWATCH_ICONS = [
  [/candle|wax/i, Flame],
  [/shoe|sneaker|boot/i, Footprints],
  [/hanging|macram|wall/i, Flower2],
  [/jumper|sweater|knit|scarf|wool/i, Shirt],
  [/tee|shirt|hoodie/i, Shirt],
];
function hash(str = '') {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

// Gradient placeholder until real photos are uploaded.
export function Swatch({ title = '', section = 'software' }) {
  const set = SWATCHES[section] || SWATCHES.software;
  const bg = set[hash(title) % set.length];
  const fallback = section === 'clothes' ? Shirt : section === 'crafts' ? Palette : Code2;
  const Icon = SWATCH_ICONS.find(([re]) => re.test(title))?.[1] || fallback;
  return (
    <div className="swatch" style={{ '--sw-bg': bg }} aria-hidden="true">
      <Icon strokeWidth={1.5} />
    </div>
  );
}

/* ---------- Designs gallery ---------- */
export function DesignCard({ design }) {
  const images = design.images || [];
  const ask = `/request-design?section=${design.section}&design=${encodeURIComponent(design.title)}`;
  return (
    <article className="design">
      <div className="design-media">
        {images[0] ? <img src={images[0]} alt={design.title} loading="lazy" /> : <Swatch title={design.title} section={design.section} />}
        {images.length > 1 && <span className="count">{images.length} photos</span>}
      </div>
      <div className="design-body">
        <h3>{design.title}</h3>
        {design.description && <p>{design.description}</p>}
        <Link to={ask} className="btn btn-ghost btn-small">Request something similar</Link>
      </div>
    </article>
  );
}

/* ---------- Services ---------- */
const SERVICE_ICONS = [
  [/commerce|shop/i, ShoppingBag],
  [/mern|rescue|rebuild/i, RefreshCw],
  [/payment/i, CreditCard],
  [/saas/i, Layers],
  [/chat ?bot/i, Bot],
  [/qr/i, QrCode],
  [/backup|migration/i, DatabaseBackup],
  [/video/i, Clapperboard],
  [/content|writing/i, PenLine],
];
const BADGE_GRADIENTS = [
  'linear-gradient(135deg, #6a4cf5, #3a24b8)',
  'linear-gradient(135deg, #ff7a45, #ef3e1c)',
  'linear-gradient(135deg, #3b9bff, #1d5fe0)',
  'linear-gradient(135deg, #5b3fd6, #2d1f8f)',
  'linear-gradient(135deg, #ff4f8b, #e0245e)',
  'linear-gradient(135deg, #b15cff, #7c2bea)',
];

export function serviceIcon(title = '') {
  return SERVICE_ICONS.find(([re]) => re.test(title))?.[1] || Code2;
}

export function IconBadge({ icon: Icon, index = 0 }) {
  return (
    <span className="icon-badge" aria-hidden="true">
      <span style={{ '--grad': BADGE_GRADIENTS[index % BADGE_GRADIENTS.length] }}>
        <Icon size={22} strokeWidth={1.8} />
      </span>
    </span>
  );
}

export function ServiceGrid({ services = [], limit }) {
  const list = limit ? services.slice(0, limit) : services;
  return (
    <div className="service-grid">
      {list.map((s, i) => (
        <Link key={s._id} to={`/software?service=${s._id}#quote`} className="service-cell">
          <IconBadge icon={serviceIcon(s.title)} index={i} />
          <div>
            <h3>{s.title}</h3>
            <p>{s.summary}</p>
            <span className="from">{s.startingPrice != null ? `From ${formatPrice(s.startingPrice)}` : 'Priced per project'}</span>
          </div>
          <ArrowUpRight className="cell-go" size={22} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

/* ---------- Journal ---------- */
export function PostCard({ post }) {
  return (
    <Link to={`/journal/${post.slug}`} className="post-card">
      <div className="post-cover">
        {post.coverImage ? (
          <img src={post.coverImage} alt="" loading="lazy" />
        ) : (
          <Swatch title={post.title} section={post.section === 'software' || post.section === 'general' ? 'software' : post.section} />
        )}
      </div>
      <div className="post-body">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        <h3>{post.title}</h3>
        {post.excerpt && <p>{post.excerpt}</p>}
      </div>
    </Link>
  );
}

export function ProductCard({ product }) {
  const cart = useCart();
  const toast = useToast();
  const soldOut = product.stock === 0 && !product.madeToOrder;

  function quickAdd() {
    cart.add(product, 1);
    toast({ message: `Added ${product.title} to your basket.`, action: { label: 'View basket', to: '/basket' } });
  }

  const secondImage = product.images?.[1];
  return (
    <article className="product" data-section={product.section}>
      <div className="product-media">
        {product.madeToOrder ? (
          <span className="product-badge">Made to order</span>
        ) : product.stock > 0 && product.stock < 5 ? (
          <span className="product-badge">Only {product.stock} left</span>
        ) : null}
        {product.images?.[0] ? (
          <img className="product-img product-img-a" src={product.images[0]} alt="" loading="lazy" />
        ) : (
          <Swatch title={product.title} section={product.section} />
        )}
        {secondImage && (
          <img className="product-img product-img-b" src={secondImage} alt="" loading="lazy" aria-hidden="true" />
        )}
        {!soldOut && (
          <button type="button" className="quick-add" onClick={quickAdd} aria-label={`Add ${product.title} to basket`}>
            <ShoppingBag size={16} aria-hidden="true" /> Add to basket
          </button>
        )}
      </div>
      {/* The title link stretches over the whole card, so the card opens the product. */}
      <p className="product-title">
        <Link to={`/products/${product.slug}`} className="product-link">{product.title}</Link>
      </p>
      <div className="product-meta">
        <span>{product.category?.name}</span>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
    </article>
  );
}

/* ---------- Form fields ---------- */
export function Field({ label, hint, error, children }) {
  return (
    <label className="field" data-invalid={error ? '' : undefined}>
      <span>
        {label} {hint && <span className="hint">({hint})</span>}
      </span>
      {children}
      {error && <span className="error">{error}</span>}
    </label>
  );
}

export function ImageUploader({ value = [], onChange, max = 6, label = 'Images' }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const id = useId();

  async function handleFiles(e) {
    const files = [...e.target.files].slice(0, max - value.length);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      const urls = await uploadImages(files);
      onChange([...value, ...urls]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="field">
      <span>
        {label} <span className="hint">(up to {max}, 5 MB each)</span>
      </span>
      {value.length > 0 && (
        <div className="thumbs">
          {value.map((url) => (
            <div className="thumb" key={url}>
              <img src={url} alt="" />
              <button type="button" aria-label="Remove image" onClick={() => onChange(value.filter((u) => u !== url))}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {value.length < max && (
        <div className="file-pick">
          <input
            id={id}
            className="visually-hidden"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            disabled={busy}
            onChange={handleFiles}
          />
          <label htmlFor={id} className="btn btn-ghost btn-small">
            {busy ? 'Uploading…' : 'Add images'}
          </label>
        </div>
      )}
      {error && <span className="error">{error}</span>}
    </div>
  );
}

/* ---------- Route guards ---------- */
export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (ready && !user) navigate('/login', { replace: true, state: { from: location.pathname } });
  }, [ready, user, navigate, location.pathname]);
  if (!ready || !user) return <div className="page"><Loading /></div>;
  return children;
}
