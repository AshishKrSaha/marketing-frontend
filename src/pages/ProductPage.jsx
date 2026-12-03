import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';
import { SECTIONS } from '../lib/constants.js';
import { useCart } from '../context/CartContext.jsx';
import { ErrorNote, Loading, Swatch } from '../components/ui.jsx';

export default function ProductPage() {
  const { slug } = useParams();
  const { data: product, loading, error } = useApi(`/products/${slug}`);
  const cart = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [added, setAdded] = useState(false);

  if (loading) return <div className="page page-head"><Loading /></div>;
  if (error || !product) {
    return (
      <div className="page page-head">
        <ErrorNote error={error} />
        <p><Link to="/crafts">Back to the shop</Link></p>
      </div>
    );
  }

  const section = SECTIONS[product.section];
  const images = product.images || [];
  const soldOut = product.stock === 0 && !product.madeToOrder;

  function addToBasket() {
    cart.add(product, qty);
    setAdded(true);
  }

  return (
    <div className="page" data-dye={section.dye} style={{ paddingTop: "var(--space-7)" }}>
      <p className="crumbs">
        <Link to={section.path}>{section.label}</Link>
        {product.category && (
          <>
            {' / '}
            <Link to={`${section.path}?category=${product.category.slug}`}>{product.category.name}</Link>
          </>
        )}
      </p>
      <div className="split">
        <div className="gallery">
          <div className="gallery-main">
            {images[active] ? <img src={images[active]} alt={product.title} /> : <Swatch title={product.title} section={product.section} />}
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                <button
                  type="button"
                  key={src}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === active}
                  onClick={() => setActive(i)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1>{product.title}</h1>
          <p className="price-big">{formatPrice(product.price)}</p>
          {product.madeToOrder && (
            <p className="muted">Made to order. We'll confirm details and timing with you before we start.</p>
          )}
          {product.stock > 0 && product.stock < 5 && <p className="muted">Only {product.stock} left.</p>}
          <div className="prose">
            <p>{product.description}</p>
          </div>

          {soldOut ? (
            <p className="alert">Sold out. Ask us to make another one below.</p>
          ) : (
            <div className="btn-row" style={{ margin: 'var(--space-5) 0' }}>
              <div className="qty" aria-label="Quantity">
                <button type="button" aria-label="One fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <output aria-live="polite">{qty}</output>
                <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
              </div>
              <button type="button" className="btn" onClick={addToBasket}>Add to basket</button>
            </div>
          )}
          {added && (
            <p className="alert success" role="status">
              Added to your basket.{' '}
              <button type="button" className="btn btn-quiet btn-small" onClick={() => navigate('/basket')}>
                View basket
              </button>
            </p>
          )}

          <div className="request-strip" style={{ marginTop: "var(--space-6)", padding: "var(--space-5)" }}>
            <h2 style={{ fontSize: 'var(--fs-md)' }}>Want it a little different?</h2>
            <p>Ask for another colour, size or design based on this piece.</p>
            <Link to={`/request-design?product=${product._id}&title=${encodeURIComponent(product.title)}`} className="btn btn-ghost">
              Request a variation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
