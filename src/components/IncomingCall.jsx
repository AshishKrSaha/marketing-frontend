import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { useSocket } from '../context/RealtimeContext.jsx';

/**
 * Rings anywhere on the site (public pages and admin) when the other side
 * starts a call: Join or Decline. Stops ringing if they hang up first.
 */
export default function IncomingCall() {
  const socket = useSocket();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [call, setCall] = useState(null);

  useEffect(() => {
    if (!socket) return undefined;
    const onIncoming = (payload) => {
      // Already on that call's screen: nothing to ring.
      if (window.location.pathname === `/call/${payload.meetingId}`) return;
      setCall(payload);
    };
    const onEnded = ({ meetingId }) => setCall((c) => (c?.meetingId === meetingId ? null : c));
    socket.on('call:incoming', onIncoming);
    socket.on('call:ended', onEnded);
    return () => {
      socket.off('call:incoming', onIncoming);
      socket.off('call:ended', onEnded);
    };
  }, [socket]);

  // Stop ringing after 45 seconds.
  useEffect(() => {
    if (!call) return undefined;
    const id = setTimeout(() => setCall(null), 45000);
    return () => clearTimeout(id);
  }, [call]);

  useEffect(() => {
    if (call && pathname === `/call/${call.meetingId}`) setCall(null);
  }, [pathname, call]);

  if (!call) return null;

  const join = () => {
    const id = call.meetingId;
    setCall(null);
    navigate(`/call/${id}`);
  };
  const decline = () => {
    socket?.emit('call:decline', { meetingId: call.meetingId });
    setCall(null);
  };
  const Icon = call.mode === 'video' ? Video : Phone;

  return (
    <div className="incoming" role="alertdialog" aria-labelledby="incoming-title" aria-describedby="incoming-sub">
      <div className="incoming-ring" aria-hidden="true">
        <span />
        <span />
        <Icon size={22} />
      </div>
      <div className="incoming-text">
        <strong id="incoming-title">{call.from} is calling</strong>
        <small id="incoming-sub">
          {call.mode === 'video' ? 'Video call' : 'Audio call'}: {call.subject}
        </small>
      </div>
      <div className="incoming-actions">
        <button type="button" className="call-btn decline" onClick={decline} aria-label="Decline call">
          <PhoneOff size={18} />
        </button>
        <button type="button" className="call-btn accept" onClick={join} aria-label="Join call">
          <Icon size={18} />
        </button>
      </div>
    </div>
  );
}
