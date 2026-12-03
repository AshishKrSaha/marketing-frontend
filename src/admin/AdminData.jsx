import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api.js';

/**
 * Live admin counts (new requests, orders awaiting payment, meetings…).
 * Loaded once, refreshed quietly every 30 s while the tab is visible, and
 * refreshed immediately after any change via `refresh()`. No flicker: the
 * previous numbers stay on screen while new ones load.
 */
const StatsContext = createContext({ stats: null, refresh: () => {} });

export function AdminStatsProvider({ children }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      setStats(await api('/admin/stats'));
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    const onVisible = () => !document.hidden && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const value = useMemo(() => ({ stats, error, refresh }), [stats, error, refresh]);
  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
}

export const useAdminStats = () => useContext(StatsContext);

/** Total of everything waiting for a reply. */
export function openCount(stats) {
  if (!stats) return 0;
  const t = stats.newEnquiriesByType || {};
  return (stats.ordersAwaiting || 0) + (stats.meetingsRequested || 0) + (t.design || 0) + (t.quote || 0) + (t.advertising || 0) + (t.contact || 0);
}
