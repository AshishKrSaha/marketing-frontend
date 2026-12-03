import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

/* ---------- Confirm dialog (replaces window.confirm) ---------- */
const ConfirmContext = createContext(async () => false);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const confirmBtn = useRef(null);

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        setDialog({ ...opts, resolve });
      }),
    []
  );

  const close = (answer) => {
    dialog?.resolve(answer);
    setDialog(null);
  };

  useEffect(() => {
    if (!dialog) return undefined;
    confirmBtn.current?.focus();
    const onKey = (e) => e.key === 'Escape' && close(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialog]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body">
            <span className={`modal-icon${dialog.tone === 'danger' ? ' danger' : ''}`} aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
            <h2 id="confirm-title">{dialog.title}</h2>
            {dialog.message && <p id="confirm-body">{dialog.message}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => close(false)}>
                {dialog.cancelLabel || 'Cancel'}
              </button>
              <button
                ref={confirmBtn}
                type="button"
                className={`btn${dialog.tone === 'danger' ? ' btn-danger-solid' : ''}`}
                onClick={() => close(true)}
              >
                {dialog.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);

/* ---------- Switch (on/off toggle) ---------- */
export function Switch({ checked, onChange, label, disabled, size = 'md' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      disabled={disabled}
      className={`switch switch-${size}${checked ? ' on' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
    >
      <span />
    </button>
  );
}

/* ---------- Spinner & skeletons ---------- */
export function Spinner({ size = 16 }) {
  return <Loader2 size={size} className="spin" aria-hidden="true" />;
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return (
    <div className="table-wrap" aria-busy="true" aria-label="Loading">
      <table className="table">
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r}>
              {Array.from({ length: cols }, (_, c) => (
                <td key={c}>
                  <span className="sk" style={{ width: c === 0 ? '2.75rem' : `${50 + ((r * 7 + c * 13) % 40)}%`, height: c === 0 ? '2.75rem' : '0.8rem' }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonList({ rows = 5 }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div className="sk-row" key={i}>
          <span className="sk" style={{ width: '2.25rem', height: '2.25rem', borderRadius: 12 }} />
          <span className="sk-lines">
            <span className="sk" style={{ width: '40%' }} />
            <span className="sk" style={{ width: '80%' }} />
            <span className="sk" style={{ width: '60%' }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function SkeletonPanels() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="sk sk-band" />
      <div className="overview-grid">
        {[0, 1, 2, 3].map((i) => (
          <div className="panel" key={i}>
            <span className="sk" style={{ width: '35%', height: '1rem', marginBottom: '1.25rem' }} />
            <SkeletonList rows={3} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Keyboard shortcut helper ---------- */
// Runs `handler` for Ctrl/⌘ + key. Ignores the shortcut while a modal is open.
export function useShortcut(key, handler, enabled = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === key) {
        e.preventDefault();
        ref.current(e);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [key, enabled]);
}
