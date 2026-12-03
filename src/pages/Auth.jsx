import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Code2, Palette, Shirt } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { INTEREST_OPTIONS, SECTIONS } from '../lib/constants.js';
import { Field } from '../components/ui.jsx';

const DYE_VARS = { madder: 'var(--coral-deep)', weld: 'var(--violet)', indigo: 'var(--blue-strong)' };
const dyeFor = (interest) => DYE_VARS[SECTIONS[interest].dye];
const INTEREST_ICONS = { crafts: Palette, clothes: Shirt, it: Code2 };

export function InterestPicker({ value, onChange, legend = 'What are you most interested in?' }) {
  return (
    <fieldset className="interest-pick">
      <legend className="field">
        <span>{legend}</span>
      </legend>
      {INTEREST_OPTIONS.map((o) => (
        <label key={o.value} style={{ '--dye': dyeFor(o.value) }}>
          <input type="radio" name="interest" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          {(() => {
            const Icon = INTEREST_ICONS[o.value];
            return <Icon size={22} strokeWidth={1.7} aria-hidden="true" />;
          })()}
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

export function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const from = location.state?.from;

  // Redirect once signed in (also covers visiting /login while already signed in).
  useEffect(() => {
    if (user) navigate(from || (user.role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
  }, [user, from, navigate]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="auth">
        <h1 style={{ fontSize: 'var(--fs-xl)' }}>Sign in</h1>
        <form className="form" onSubmit={submit}>
          {error && <div className="alert" role="alert">{error}</div>}
          <Field label="Email">
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>
          <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p style={{ marginTop: 'var(--space-5)' }}>
          New here? <Link to="/register" state={location.state}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', interest: 'crafts' });
  const [state, setState] = useState({ busy: false, error: null, fields: {} });

  const from = location.state?.from;
  useEffect(() => {
    if (user) navigate(from || '/dashboard', { replace: true });
  }, [user, from, navigate]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, error: null, fields: {} });
    try {
      await register(form);
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {} });
    }
  }

  return (
    <div className="page">
      <div className="auth">
        <h1 style={{ fontSize: 'var(--fs-xl)' }}>Create an account</h1>
        <p className="muted">Track your orders, design requests and meetings in one place.</p>
        <form className="form" onSubmit={submit}>
          {state.error && <div className="alert" role="alert">{state.error}</div>}
          <Field label="Name" error={state.fields.name}>
            <input autoComplete="name" required value={form.name} onChange={set('name')} />
          </Field>
          <Field label="Email" error={state.fields.email}>
            <input type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
          </Field>
          <Field label="Password" hint="at least 8 characters" error={state.fields.password}>
            <input type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={set('password')} />
          </Field>
          <InterestPicker value={form.interest} onChange={(interest) => setForm((f) => ({ ...f, interest }))} />
          <p className="muted" style={{ margin: 0, fontSize: 'var(--fs-sm)' }}>
            We’ll show you this first on your page. You can change it any time.
          </p>
          <button className="btn" disabled={state.busy}>{state.busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p style={{ marginTop: 'var(--space-5)' }}>
          Already have an account? <Link to="/login" state={location.state}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
