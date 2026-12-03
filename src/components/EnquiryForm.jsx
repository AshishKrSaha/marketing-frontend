import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Field, ImageUploader } from './ui.jsx';

/**
 * One form for every kind of enquiry (design request, software quote,
 * advertising, general message). Signed-in users get their details filled in
 * and can follow the request from their page.
 */
export default function EnquiryForm({
  type,
  submitLabel = 'Send request',
  subjectLabel = 'What do you need?',
  subjectPlaceholder,
  messageLabel = 'Details',
  messagePlaceholder,
  showBudget = false,
  showImages = false,
  showPhone = true,
  defaults = {},
  extra = {},
}) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: defaults.subject || '',
    message: '',
    budget: '',
  });
  const [images, setImages] = useState([]);
  const [state, setState] = useState({ status: 'idle', error: null, fields: {} });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Fill in contact details once the session has loaded, without overwriting typing.
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email, phone: f.phone || user.phone || '' }));
  }, [user]);

  async function submit(e) {
    e.preventDefault();
    setState({ status: 'sending', error: null, fields: {} });
    try {
      await api('/enquiries', {
        method: 'POST',
        body: { ...form, ...extra, type, referenceImages: images },
      });
      setState({ status: 'sent', error: null, fields: {} });
    } catch (err) {
      setState({ status: 'idle', error: err.message, fields: err.fields || {} });
    }
  }

  if (state.status === 'sent') {
    return (
      <div className="alert success" role="status">
        <strong>Request sent.</strong> We'll reply to {form.email} within two working days.
        {user && (
          <>
            {' '}
            You can follow it on <Link to="/dashboard">your page</Link>.
          </>
        )}
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {state.error && (
        <div className="alert" role="alert">
          {state.error}
        </div>
      )}
      <div className="form-grid">
        <Field label="Your name" error={state.fields.name}>
          <input value={form.name} onChange={set('name')} required autoComplete="name" />
        </Field>
        <Field label="Email" error={state.fields.email}>
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </Field>
        {showPhone && (
          <Field label="Phone" hint="optional">
            <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </Field>
        )}
        {showBudget && (
          <Field label="Budget" hint="optional">
            <input value={form.budget} onChange={set('budget')} placeholder="e.g. €1,000 to €2,000" />
          </Field>
        )}
      </div>
      <Field label={subjectLabel} error={state.fields.subject}>
        <input value={form.subject} onChange={set('subject')} required placeholder={subjectPlaceholder} />
      </Field>
      <Field label={messageLabel} error={state.fields.message}>
        <textarea value={form.message} onChange={set('message')} required placeholder={messagePlaceholder} />
      </Field>
      {showImages &&
        (user ? (
          <ImageUploader label="Reference pictures" value={images} onChange={setImages} />
        ) : (
          <p className="muted">
            <Link to="/login">Sign in</Link> to attach reference pictures.
          </p>
        ))}
      <div>
        <button className="btn" disabled={state.status === 'sending'}>
          {state.status === 'sending' ? 'Sending…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
