import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mic, MicOff, MonitorUp, MonitorX, PhoneOff, Video, VideoOff } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/RealtimeContext.jsx';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

function mediaError(err) {
  if (err?.name === 'NotAllowedError') return 'Your browser blocked the camera or microphone. Allow access (the icon in the address bar), then reload this page.';
  if (err?.name === 'NotFoundError') return 'No microphone was found. Connect one and reload this page.';
  if (err?.name === 'NotReadableError') return 'Another app is using your camera or microphone. Close it and reload this page.';
  return 'Your camera or microphone couldn’t be started. Reload the page to try again.';
}

/** 0–1 loudness of a stream, for the "speaking" ring on audio calls. */
function useAudioLevel(stream) {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!stream || !stream.getAudioTracks().length) return undefined;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return undefined;
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let frame;
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((s, v) => s + v, 0) / data.length;
      setLevel(Math.min(1, avg / 60));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      ctx.close();
    };
  }, [stream]);
  return level;
}

function useTimer(running) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    setSecs(0);
    const start = Date.now();
    const id = setInterval(() => setSecs(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, [running]);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function bind(el, stream) {
  if (el && el.srcObject !== stream) el.srcObject = stream || null;
}

export default function CallRoom() {
  const { id } = useParams();
  const { user } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const backTo = user.role === 'admin' ? '/admin/meetings' : '/meetings';

  const [info, setInfo] = useState(null);
  const [phase, setPhase] = useState('preparing'); // preparing | waiting | connecting | connected | error
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [previewStream, setPreviewStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const pcRef = useRef(null);
  const iceRef = useRef([]);
  const localRef = useRef(null);
  const screenRef = useRef(null);
  const pending = useRef([]);
  const remoteVideo = useRef(null);
  const remoteAudio = useRef(null);
  const selfVideo = useRef(null);

  const isVideo = info?.mode === 'video';
  const timer = useTimer(phase === 'connected');
  const remoteLevel = useAudioLevel(remoteStream);
  const localLevel = useAudioLevel(localStream);

  // 1. Load the call, network settings and the camera/microphone.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [details, ice] = await Promise.all([api(`/meetings/${id}/call`), api('/meetings/ice')]);
        if (cancelled) return;
        if (!details.callsEnabled) throw new Error('In-app calls are switched off at the moment.');
        setInfo(details);
        iceRef.current = ice.iceServers;
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true },
            video: details.mode === 'video' ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false,
          });
        } catch (err) {
          if (details.mode === 'video' && err?.name === 'NotFoundError') {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setCamOn(false);
            setNotice('No camera found, so you’re joining with audio only.');
          } else {
            throw Object.assign(new Error(mediaError(err)), { media: true });
          }
        }
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localRef.current = stream;
        setLocalStream(stream);
        setPreviewStream(stream);
        setPhase('waiting');
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setPhase('error');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Stop the camera and microphone when leaving the page.
  useEffect(
    () => () => {
      localRef.current?.getTracks().forEach((t) => t.stop());
      screenRef.current?.stop();
      pcRef.current?.close();
    },
    []
  );

  const send = useCallback((data) => socket?.emit('call:signal', { meetingId: id, data }), [socket, id]);

  const createPeer = useCallback(() => {
    pcRef.current?.close();
    pending.current = [];
    const pc = new RTCPeerConnection({ iceServers: iceRef.current });
    const local = localRef.current;
    local.getTracks().forEach((t) => pc.addTrack(t, local));
    // Keep sharing the screen if a new connection is made mid-share.
    if (screenRef.current) {
      const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
      sender?.replaceTrack(screenRef.current);
    }
    pc.ontrack = (e) => setRemoteStream(e.streams[0]);
    pc.onicecandidate = (e) => e.candidate && send({ candidate: e.candidate });
    pc.onconnectionstatechange = () => {
      if (pc !== pcRef.current) return;
      if (pc.connectionState === 'connected') {
        setPhase('connected');
        setNotice(null);
      } else if (pc.connectionState === 'failed') {
        setPhase('error');
        setError('The call couldn’t connect. Some networks block direct calls; a TURN relay server fixes this (see the setup notes).');
      }
    };
    pcRef.current = pc;
    return pc;
  }, [send]);

  const flushCandidates = async (pc) => {
    for (const c of pending.current.splice(0)) await pc.addIceCandidate(c).catch(() => {});
  };

  // 2. Join the call room, ring the other person, and exchange the WebRTC handshake.
  useEffect(() => {
    if (!socket || phase === 'preparing' || phase === 'error' || !localRef.current) return undefined;

    const onPeerJoined = async () => {
      // We were here first: we make the offer.
      setNotice(null);
      setPhase('connecting');
      const pc = createPeer();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      send({ sdp: pc.localDescription });
    };
    const onSignal = async ({ data }) => {
      if (data.sdp?.type === 'offer') {
        setPhase('connecting');
        const pc = createPeer();
        await pc.setRemoteDescription(data.sdp);
        await flushCandidates(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        send({ sdp: pc.localDescription });
      } else if (data.sdp?.type === 'answer' && pcRef.current) {
        await pcRef.current.setRemoteDescription(data.sdp);
        await flushCandidates(pcRef.current);
      } else if (data.candidate) {
        const pc = pcRef.current;
        if (pc?.remoteDescription) await pc.addIceCandidate(data.candidate).catch(() => {});
        else pending.current.push(data.candidate);
      }
    };
    const onPeerLeft = ({ name }) => {
      pcRef.current?.close();
      pcRef.current = null;
      setRemoteStream(null);
      setPhase('waiting');
      setNotice(`${name} left the call. You can wait here or hang up.`);
    };
    const onDeclined = ({ by }) => setNotice(`${by} declined the call.`);

    const join = () =>
      socket.emit('call:join', { meetingId: id }, async (ack) => {
        if (ack?.error) {
          setError(ack.error);
          setPhase('error');
          return;
        }
        if (ack.peers.length) {
          setPhase('connecting'); // they'll send us an offer
          return;
        }
        // We're first: ring the other side.
        try {
          await api(`/meetings/${id}/start`, { method: 'POST' });
        } catch (err) {
          setError(err.message);
          setPhase('error');
        }
      });

    socket.on('call:peer-joined', onPeerJoined);
    socket.on('call:signal', onSignal);
    socket.on('call:peer-left', onPeerLeft);
    socket.on('call:declined', onDeclined);
    socket.on('connect', join); // rejoin after a dropped connection
    if (socket.connected) join();

    return () => {
      socket.off('call:peer-joined', onPeerJoined);
      socket.off('call:signal', onSignal);
      socket.off('call:peer-left', onPeerLeft);
      socket.off('call:declined', onDeclined);
      socket.off('connect', join);
      socket.emit('call:leave', { meetingId: id });
    };
    // Only (re)run when the socket arrives or media becomes ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, id, localStream]);

  // Attach streams to their elements.
  useEffect(() => {
    bind(remoteVideo.current, remoteStream);
    bind(remoteAudio.current, remoteStream);
  });
  useEffect(() => {
    bind(selfVideo.current, previewStream);
  });

  function toggleMic() {
    const next = !micOn;
    localRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicOn(next);
  }
  function toggleCam() {
    const next = !camOn;
    localRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamOn(next);
  }
  function stopShare() {
    const cam = localRef.current?.getVideoTracks()[0] || null;
    const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === 'video' || s.track === screenRef.current);
    sender?.replaceTrack(cam);
    screenRef.current?.stop();
    screenRef.current = null;
    setPreviewStream(localRef.current);
    setSharing(false);
  }
  async function toggleShare() {
    if (sharing) return stopShare();
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = display.getVideoTracks()[0];
      screenRef.current = track;
      const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === 'video');
      await sender?.replaceTrack(track);
      track.onended = stopShare;
      setPreviewStream(display);
      setSharing(true);
    } catch {
      /* cancelled the picker */
    }
  }
  function hangUp() {
    navigate(backTo);
  }

  const other = info?.other?.name || 'The other person';
  const status =
    phase === 'connected'
      ? timer
      : phase === 'connecting'
        ? 'Connecting…'
        : phase === 'waiting'
          ? 'Waiting'
          : phase === 'preparing'
            ? 'Starting…'
            : 'Not connected';
  const showRemoteVideo = isVideo && phase === 'connected' && remoteStream?.getVideoTracks().length > 0;
  const canShare = isVideo && typeof navigator.mediaDevices?.getDisplayMedia === 'function';

  return (
    <div className={`call${isVideo ? ' call-video' : ' call-audio'}`}>
      <header className="call-top">
        <Link to={backTo} className="call-back" aria-label="Leave the call">
          <ArrowLeft size={18} />
        </Link>
        <div className="call-title">
          <strong>{info?.subject || 'Call'}</strong>
          <small>
            {isVideo ? 'Video call' : 'Audio call'} with {other}
          </small>
        </div>
        <span className={`call-status ${phase}`} role="status">
          {phase === 'connected' && <i aria-hidden="true" />}
          {status}
        </span>
      </header>

      <main className="call-stage">
        {/* Remote media elements stay mounted so audio keeps playing. */}
        <video ref={remoteVideo} className={`remote-video${showRemoteVideo ? ' on' : ''}`} autoPlay playsInline />
        {!isVideo && <audio ref={remoteAudio} autoPlay />}

        {!showRemoteVideo && (
          <div className="call-center">
            {phase === 'error' ? (
              <div className="call-error" role="alert">
                <strong>Can’t join the call</strong>
                <p>{error}</p>
                <Link to={backTo} className="btn btn-light">Back to meetings</Link>
              </div>
            ) : (
              <>
                <div className={`call-avatar${phase === 'waiting' ? ' ringing' : ''}`} style={{ '--lvl': phase === 'connected' ? remoteLevel : 0 }}>
                  <span className="pulse" />
                  <span className="pulse" />
                  <span className="face">{info ? initials(other) : ''}</span>
                </div>
                <h1>{other}</h1>
                <p>
                  {phase === 'preparing' && (isVideo ? 'Getting your camera and microphone ready…' : 'Getting your microphone ready…')}
                  {phase === 'waiting' && `Waiting for ${other} to join. We’ve let them know you’re here.`}
                  {phase === 'connecting' && 'Connecting…'}
                  {phase === 'connected' && (isVideo ? `${other} has their camera off.` : 'Connected')}
                </p>
              </>
            )}
          </div>
        )}

        {isVideo && phase !== 'error' && (
          <div className={`self-view${sharing ? ' sharing' : ''}`}>
            <video ref={selfVideo} muted autoPlay playsInline className={camOn || sharing ? '' : 'hidden'} />
            {!camOn && !sharing && <span className="self-off">{initials(user.name)}</span>}
            <span className="self-label">
              {sharing ? 'Sharing your screen' : 'You'}
              {!micOn && <MicOff size={12} aria-label="muted" />}
            </span>
          </div>
        )}
        {!isVideo && phase !== 'error' && (
          <div className="self-chip" style={{ '--lvl': micOn ? localLevel : 0 }}>
            <span className="face">{initials(user.name)}</span>
            You{!micOn && ', muted'}
          </div>
        )}

        {notice && <div className="call-notice" role="status">{notice}</div>}
      </main>

      {phase !== 'error' && (
        <footer className="call-controls">
          <button type="button" className={`call-btn${micOn ? '' : ' off'}`} onClick={toggleMic} aria-pressed={!micOn} aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}>
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
            <span>{micOn ? 'Mute' : 'Unmute'}</span>
          </button>
          {isVideo && (
            <button type="button" className={`call-btn${camOn ? '' : ' off'}`} onClick={toggleCam} aria-pressed={!camOn} aria-label={camOn ? 'Turn camera off' : 'Turn camera on'} disabled={!localStream?.getVideoTracks().length}>
              {camOn ? <Video size={20} /> : <VideoOff size={20} />}
              <span>{camOn ? 'Camera' : 'Camera off'}</span>
            </button>
          )}
          {canShare && (
            <button type="button" className={`call-btn${sharing ? ' active' : ''}`} onClick={toggleShare} aria-pressed={sharing} aria-label={sharing ? 'Stop sharing your screen' : 'Share your screen'} disabled={phase !== 'connected'}>
              {sharing ? <MonitorX size={20} /> : <MonitorUp size={20} />}
              <span>{sharing ? 'Stop sharing' : 'Share screen'}</span>
            </button>
          )}
          <button type="button" className="call-btn hangup" onClick={hangUp} aria-label="Hang up">
            <PhoneOff size={20} />
            <span>Hang up</span>
          </button>
        </footer>
      )}
    </div>
  );
}
