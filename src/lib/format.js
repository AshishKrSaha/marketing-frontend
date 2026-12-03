import { STATUS_LABELS } from './constants.js';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
export const formatPrice = (value) => (value == null || value === '' ? '' : euro.format(Number(value)));

const dateFmt = new Intl.DateTimeFormat('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('en-IE', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
export const formatDate = (v) => (v ? dateFmt.format(new Date(v)) : '');
export const formatDateTime = (v) => (v ? dateTimeFmt.format(new Date(v)) : '');

export const statusLabel = (s) => STATUS_LABELS[s] || s;

// <input type="datetime-local"> wants local time without a zone.
export function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
