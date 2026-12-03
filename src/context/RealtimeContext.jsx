import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const RealtimeContext = createContext(null);

/**
 * One real-time connection per signed-in visitor, used for calls
 * (ringing and the WebRTC handshake). Disconnects on sign-out.
 */
export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    const s = io({ withCredentials: true, transports: ['websocket', 'polling'] });
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <RealtimeContext.Provider value={socket}>{children}</RealtimeContext.Provider>;
}

export const useSocket = () => useContext(RealtimeContext);
