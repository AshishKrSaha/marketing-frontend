import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronsUpDown, PencilLine, Plus, Search, Trash2, X } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { getPath } from '../lib/format.js';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorNote, Field, ImageUploader } from '../components/ui.jsx';
import { AdminHead } from './AdminLayout.jsx';
import { useAdminStats } from './AdminData.jsx';
import { SkeletonRows, Spinner, Switch, useConfirm, useShortcut } from './Feedback.jsx';

/* ---------- Field rendering driven by config ---------- */
function RefSelect({ field, value, onChange, form }) {
  const { data } = useApi(field.source);
  const options = (data || []).filter((o) => !field.filter || field.filter(o, form));
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
      <option value="">{field.placeholder || 'None'}</option>
      {options.map((o) => (
        <option key={o._id} value={o._id}>
          {o[field.optionLabel || 'name']}
        </option>
      ))}
    </select>
  );
}

export function ConfigField({ field, value, onChange, form, error }) {
  if (field.type === 'images') {
    return <ImageUploader label={field.label} value={value || []} max={field.max} onChange={onChange} />;
  }
  if (field.type === 'image') {
    return (
      <ImageUploader label={field.label} value={value ? [value] : []} max={1} onChange={(urls) => onChange(urls[0] || '')} />
    );
  }
  if (field.type === 'checkbox') {
    return (
      <div className="switch-row">
        <span>
          {field.label}
          {field.hint && <small>{field.hint}</small>}
        </span>
        <Switch checked={Boolean(value)} onChange={onChange} label={field.label} />
      </div>
    );
  }

  let control;
  if (field.type === 'textarea') {
    control = <textarea rows={field.rows || 5} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  } else if (field.type === 'select') {
    control = (
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} required={field.required}>
        {!field.required && <option value="">None</option>}
        {field.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (field.type === 'ref') {
    control = <RefSelect field={field} value={value} onChange={onChange} form={form} />;
  } else {
    control = (
      <input
        type={field.type === 'tags' ? 'text' : field.type || 'text'}
        step={field.step}
        min={field.min}
        value={value ?? ''}
        required={field.required}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <Field label={field.label} hint={field.hint} error={error}>
      {control}
    </Field>
  );
}

function toForm(fields, item) {
  const out = {};
  for (const f of fields) {
    let v = item ? getPath(item, f.name) : f.default;
    if (f.type === 'ref' && v && typeof v === 'object') v = v._id;
    if (f.type === 'tags' && Array.isArray(v)) v = v.join(', ');
    out[f.name] = v ?? (f.type === 'checkbox' ? false : f.type === 'images' ? [] : '');
  }
  return out;
}

function fromForm(fields, form) {
  const out = {};
  for (const f of fields) {
    let v = form[f.name];
    if (f.type === 'tags') v = String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (f.type === 'number' && v !== '' && v != null) v = Number(v);
    out[f.name] = v;
  }
  return out;
}

/* ---------- Drawer form ---------- */
function EditDrawer({ config, item, onClose, onSaved, onDeleted }) {
  const [form, setForm] = useState(() => toForm(config.fields, item));
  const [state, setState] = useState({ busy: false, error: null, fields: {} });
  const confirm = useConfirm();
  const isNew = !item;
  const dirty = JSON.stringify(form) !== JSON.stringify(toForm(config.fields, item));

  async function close() {
    if (dirty) {
      const leave = await confirm({
        title: 'Discard your changes?',
        message: 'You have edits that haven’t been saved.',
        confirmLabel: 'Discard',
        cancelLabel: 'Keep editing',
        tone: 'danger',
      });
      if (!leave) return;
    }
    onClose();
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('.modal') && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  async function save(e) {
    e?.preventDefault();
    if (state.busy) return;
    setState({ busy: true, error: null, fields: {} });
    try {
      const body = fromForm(config.fields, form);
      const saved = isNew
        ? await api(config.endpoint, { method: 'POST', body })
        : await api(`${config.endpoint}/${item._id}`, { method: 'PATCH', body });
      onSaved(saved, isNew);
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {} });
    }
  }
  useShortcut('s', () => save());

  async function remove() {
    const name = getPath(item, config.titleField || 'title');
    const ok = await confirm({
      title: `Delete “${name}”?`,
      message: `This ${config.singular} will be removed from the site for good.`,
      confirmLabel: `Delete ${config.singular}`,
      tone: 'danger',
    });
    if (!ok) return;
    setState((s) => ({ ...s, busy: true }));
    try {
      await api(`${config.endpoint}/${item._id}`, { method: 'DELETE' });
      onDeleted(item);
    } catch (err) {
      setState({ busy: false, error: err.message, fields: {} });
    }
  }

  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head">
          <h2 id="drawer-title">{isNew ? `New ${config.singular}` : `Edit ${config.singular}`}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <form className="form" onSubmit={save}>
          {state.error && <div className="alert" role="alert">{state.error}</div>}
          {config.fields.map((f) => (
            <ConfigField
              key={f.name}
              field={f}
              form={form}
              value={form[f.name]}
              error={state.fields[f.name]}
              onChange={(v) => setForm((prev) => ({ ...prev, [f.name]: v }))}
            />
          ))}
          <div className="drawer-foot">
            <button className="btn" disabled={state.busy}>
              {state.busy && <Spinner size={15} />} {isNew ? `Create ${config.singular}` : 'Save changes'}
            </button>
            <span className="muted small">{dirty ? 'Unsaved changes. Ctrl + S saves.' : 'Ctrl + S saves'}</span>
            {!isNew && (
              <button type="button" className="icon-btn danger push-right" onClick={remove} disabled={state.busy} aria-label={`Delete ${config.singular}`} title="Delete">
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------- Sorting ---------- */
function sortValue(row, col) {
  const v = col.sortBy ? col.sortBy(row) : getPath(row, col.key);
  if (v == null) return '';
  return typeof v === 'string' ? v.toLowerCase() : v;
}

/* ---------- List + drawer ---------- */
export default function ResourceManager({ config }) {
  const { data, loading, error, reload, setData } = useApi(config.listEndpoint);
  const [params, setParams] = useSearchParams();
  const { refresh } = useAdminStats();
  const toast = useToast();
  // ?new=1 opens the add form; ?edit=<id> opens that record (used by the overview and Ctrl+K).
  const [editing, setEditing] = useState(() => (params.get('new') ? {} : null)); // null = closed, {} = new, item = edit
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: null, dir: 1 });
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    const editId = params.get('edit');
    if (editId && data) {
      const row = data.find((r) => r._id === editId);
      if (row) setEditing(row);
    }
    if ((params.get('new') || editId) && (data || params.get('new'))) setParams({}, { replace: true });
  }, [params, setParams, data]);

  const rows = useMemo(() => {
    const filtered = (data || []).filter((row) =>
      !query ? true : String(getPath(row, config.titleField || 'title') || '').toLowerCase().includes(query.toLowerCase())
    );
    const col = config.columns.find((c) => c.key === sort.key);
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const x = sortValue(a, col);
      const y = sortValue(b, col);
      return x < y ? -sort.dir : x > y ? sort.dir : 0;
    });
  }, [data, query, sort, config]);

  function toggleSort(col) {
    if (!col.sortable) return;
    setSort((s) => (s.key === col.key ? { key: col.key, dir: -s.dir } : { key: col.key, dir: 1 }));
  }

  function highlight(id) {
    setFlash(id);
    setTimeout(() => setFlash(null), 1600);
  }

  function onSaved(saved, isNew) {
    setData((list = []) => (isNew ? [saved, ...list] : list.map((r) => (r._id === saved._id ? saved : r))));
    setEditing(null);
    highlight(saved._id);
    refresh();
    const name = getPath(saved, config.titleField || 'title');
    toast({ message: isNew ? `${name} created.` : `${name} saved.` });
  }
  function onDeleted(item) {
    setData((list = []) => list.filter((r) => r._id !== item._id));
    setEditing(null);
    refresh();
    toast({ message: `${getPath(item, config.titleField || 'title')} deleted.` });
  }

  // Instant on/off switches in the table, updated optimistically.
  async function toggle(row, field, value, label) {
    setData((list) => list.map((r) => (r._id === row._id ? { ...r, [field]: value } : r)));
    try {
      const saved = await api(`${config.endpoint}/${row._id}`, { method: 'PATCH', body: { [field]: value } });
      setData((list) => list.map((r) => (r._id === saved._id ? saved : r)));
      refresh();
      toast({ message: `${getPath(row, config.titleField || 'title')}: ${label} ${value ? 'on' : 'off'}.` });
    } catch (err) {
      setData((list) => list.map((r) => (r._id === row._id ? { ...r, [field]: !value } : r)));
      toast({ message: err.message });
    }
  }

  return (
    <>
      <AdminHead icon={config.icon} title={config.title} lede={config.lede}>
        <button type="button" className="btn" onClick={() => setEditing({})}>
          <Plus size={16} aria-hidden="true" /> Add {config.singular}
        </button>
      </AdminHead>

      <div className="toolbar">
        <label className="search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder={`Search ${config.title.toLowerCase()}`}
            aria-label={`Search ${config.title.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <span className="muted small">
          {query ? `${rows.length} of ${data?.length ?? 0}` : `${data?.length ?? 0} in total`}
        </span>
      </div>

      {loading && <SkeletonRows rows={6} cols={config.columns.length} />}
      <ErrorNote error={error} onRetry={reload} />
      {data && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {config.columns.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                  >
                    {c.sortable ? (
                      <button type="button" className="th-sort" onClick={() => toggleSort(c)}>
                        {c.label}
                        {sort.key === c.key ? (
                          sort.dir === 1 ? <ArrowUp size={13} /> : <ArrowDown size={13} />
                        ) : (
                          <ChevronsUpDown size={13} className="faint" />
                        )}
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                ))}
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={config.columns.length + 1} className="muted empty-cell">
                    {query
                      ? `Nothing matches “${query}”.`
                      : `No ${config.title.toLowerCase()} yet. Use “Add ${config.singular}” to create the first one.`}
                  </td>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row._id} data-clickable className={flash === row._id ? 'flash' : undefined} onClick={() => setEditing(row)}>
                  {config.columns.map((c) => (
                    <td key={c.key}>
                      {c.toggle ? (
                        <Switch
                          size="sm"
                          checked={Boolean(row[c.toggle])}
                          label={`${c.label}: ${getPath(row, config.titleField || 'title')}`}
                          onChange={(v) => toggle(row, c.toggle, v, c.label.toLowerCase())}
                        />
                      ) : c.render ? (
                        c.render(row)
                      ) : (
                        String(getPath(row, c.key) ?? '')
                      )}
                    </td>
                  ))}
                  <td className="actions">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Edit ${getPath(row, config.titleField || 'title')}`}
                      title="Edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditing(row);
                      }}
                    >
                      <PencilLine size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditDrawer
          key={editing._id || 'new'}
          config={config}
          item={editing._id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
          onDeleted={onDeleted}
        />
      )}
    </>
  );
}
