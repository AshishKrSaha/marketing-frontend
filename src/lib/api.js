import { useCallback, useEffect, useState } from 'react';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.code = data?.code;
    this.fields = data?.errors;
  }
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.message || `Request failed (${res.status}).`, res.status, data);
  }
  return data;
}

export async function uploadImages(files) {
  const formData = new FormData();
  [...files].forEach((f) => formData.append('files', f));
  const { urls } = await api('/uploads', { method: 'POST', formData });
  return urls;
}

// Loads `path` on mount and whenever it changes. Pass null to skip.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });

  const load = useCallback(async () => {
    if (!path) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api(path);
      setState({ data, error: null, loading: false });
    } catch (error) {
      setState({ data: null, error, loading: false });
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  const setData = useCallback(
    (next) => setState((s) => ({ ...s, data: typeof next === 'function' ? next(s.data) : next })),
    []
  );

  return { ...state, reload: load, setData };
}
