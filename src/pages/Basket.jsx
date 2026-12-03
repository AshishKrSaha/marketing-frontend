import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Empty, Field, PageHead, Swatch } from '../components/ui.jsx';

export default function Basket() {
  const cart = useCart();
  const { user } = useAuth();
  const [note, setNote] = useState('');
  const [state, setState] = useState({ busy: false, error: null, order: null });

  async function placeOrder() {
    setState({ busy: true, error: null, order: null });
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { items: cart.items.map((i) => ({ product: i.product, qty: i.qty })), note },
      });
      cart.clear();
      setState({ busy: false, error: null, order });
    } catch (err) {
      setState({ busy: false, error: err.message, order: null });
    }
  }

  if (state.order) {
    return (
      <div className="page">
        <PageHead tag="Thank you" title="Order placed" lede={`Thanks. Your order total is ${formatPrice(state.order.total)}.`} />
        <p>We’ll email you to confirm the details and explain how to pay. Online payment is coming soon.</p>
        <div className="btn-row">
          <Link to="/dashboard" className="btn">See your orders</Link>
          <Link to="/crafts" className="btn btn-ghost">Keep shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHead tag="Basket" title="Your basket" />
      {cart.items.length === 0 ? (
        <Empty title="Your basket is empty">
          <p>Find something you like in the shop, or ask us to make something new.</p>
          <div className="btn-row">
            <Link to="/crafts" className="btn">Shop arts &amp; crafts</Link>
            <Link to="/clothes" className="btn btn-ghost">Shop clothes</Link>
          </div>
        </Empty>
      ) : (
        <div className="split">
          <div>
            {cart.items.map((item) => (
              <div className="basket-line" key={item.product}>
                <div className="thumb">{item.image ? <img src={item.image} alt="" /> : <Swatch title={item.title} section={item.section} />}</div>
                <div>
                  <Link to={`/products/${item.slug}`}><strong>{item.title}</strong></Link>
                  <div className="btn-row" style={{ marginTop: 'var(--space-2)' }}>
                    <div className="qty" aria-label={`Quantity of ${item.title}`}>
                      <button type="button" aria-label="One fewer" onClick={() => cart.setQty(item.product, item.qty - 1)}>−</button>
                      <output>{item.qty}</output>
                      <button type="button" aria-label="One more" onClick={() => cart.setQty(item.product, item.qty + 1)}>+</button>
                    </div>
                    <button type="button" className="btn btn-quiet btn-small" onClick={() => cart.remove(item.product)}>Remove</button>
                  </div>
                </div>
                <strong>{formatPrice(item.price * item.qty)}</strong>
              </div>
            ))}
          </div>
          <aside className="summary">
            <h2 style={{ fontSize: 'var(--fs-lg)' }}>Summary</h2>
            <div className="summary-total">
              <span>Total</span>
              <span>{formatPrice(cart.total)}</span>
            </div>
            <p className="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              Online payment isn’t live yet. Place your order and we’ll contact you to confirm and arrange payment.
            </p>
            {state.error && <div className="alert" role="alert">{state.error}</div>}
            {user ? (
              <div className="form">
                <Field label="Note for us" hint="optional">
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Sizes, colours, delivery…" />
                </Field>
                <button type="button" className="btn" onClick={placeOrder} disabled={state.busy}>
                  {state.busy ? 'Placing order…' : 'Place order'}
                </button>
              </div>
            ) : (
              <div className="btn-row">
                <Link to="/login" state={{ from: '/basket' }} className="btn">Sign in to order</Link>
                <Link to="/register" state={{ from: '/basket' }} className="btn btn-ghost">Create an account</Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
