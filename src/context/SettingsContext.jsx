import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const EMPTY = {
  contactEmail: '',
  contactPhone: '',
  advertisingIntro: '',
  youtube: { channelUrl: '', feedEnabled: false },
  roomSharing: { url: '', enabled: false },
  meetings: { callsEnabled: false },
};

const SettingsContext = createContext(EMPTY);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(EMPTY);
  useEffect(() => {
    api('/settings').then(setSettings).catch(() => {});
  }, []);
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
