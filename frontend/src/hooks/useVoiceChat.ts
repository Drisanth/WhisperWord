import { useEffect, useRef, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';

export function useVoiceChat(socket: Socket | null, roomId: string | undefined, myPlayerId: string | null) {
  const [micEnabled, setMicEnabled] = useState(false);
  const localStream = useRef<MediaStream | null>(null);
  const peers = useRef<Record<string, RTCPeerConnection>>({});
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const startVoice = useCallback(async () => {
    if (!socket || !roomId || !myPlayerId) return;
    try {
      localStream.current = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      setMicEnabled(true);
      socket.emit('webrtc_signal', { roomId, fromPlayerId: myPlayerId, toPlayerId: 'all', signal: { type: 'join_voice' } });
    } catch (err) {
      console.warn('Microphone access denied or error', err);
    }
  }, [socket, roomId, myPlayerId]);

  const toggleMic = () => {
    if (localStream.current) {
      const track = localStream.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setMicEnabled(track.enabled);
      }
    } else {
      startVoice();
    }
  };

  useEffect(() => {
    if (!socket || !myPlayerId || !roomId) return;

    const createPeer = (peerId: string, initiator: boolean) => {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      peers.current[peerId] = pc;

      if (localStream.current) {
        localStream.current.getTracks().forEach(track => pc.addTrack(track, localStream.current!));
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc_signal', { roomId, fromPlayerId: myPlayerId, toPlayerId: peerId, signal: { type: 'candidate', candidate: event.candidate } });
        }
      };

      pc.ontrack = (event) => {
        if (!audioRefs.current[peerId]) {
           const audio = document.createElement('audio');
           audio.autoplay = true;
           audio.setAttribute('playsinline', 'true'); // Required for mobile WebRTC, bypass TS lint
           document.body.appendChild(audio);
           audioRefs.current[peerId] = audio;
        }
        audioRefs.current[peerId].srcObject = event.streams[0];
        
        // Android/iOS strict autoplay policy bypass
        audioRefs.current[peerId].play().catch(err => {
             console.warn("Autoplay blocked, waiting for user interaction:", err.message);
             const unlockAudio = () => {
                 audioRefs.current[peerId]?.play().catch(e => console.error("Audio unlock failed in sub-call", e));
                 document.removeEventListener('click', unlockAudio);
                 document.removeEventListener('touchstart', unlockAudio);
             };
             document.addEventListener('click', unlockAudio);
             document.addEventListener('touchstart', unlockAudio);
        });
      };

      if (initiator) {
        pc.createOffer().then(offer => {
           pc.setLocalDescription(offer);
           socket.emit('webrtc_signal', { roomId, fromPlayerId: myPlayerId, toPlayerId: peerId, signal: { type: 'offer', offer } });
        });
      }
      return pc;
    };

    const handleSignal = async (data: any) => {
      if (data.toPlayerId !== myPlayerId && data.toPlayerId !== 'all') return;
      if (data.fromPlayerId === myPlayerId) return;

      const { fromPlayerId, signal } = data;
      let pc = peers.current[fromPlayerId];

      if (signal.type === 'join_voice') {
         // Create offer for new peer
         createPeer(fromPlayerId, true);
      } else if (signal.type === 'offer') {
         if (!pc) pc = createPeer(fromPlayerId, false);
         await pc.setRemoteDescription(new RTCSessionDescription(signal.offer));
         const answer = await pc.createAnswer();
         await pc.setLocalDescription(answer);
         socket.emit('webrtc_signal', { roomId, fromPlayerId: myPlayerId, toPlayerId: fromPlayerId, signal: { type: 'answer', answer } });
      } else if (signal.type === 'answer') {
         if (pc) await pc.setRemoteDescription(new RTCSessionDescription(signal.answer));
      } else if (signal.type === 'candidate') {
         if (pc) await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      }
    };

    socket.on('webrtc_signal', handleSignal);

    return () => {
      socket.off('webrtc_signal', handleSignal);
      
      // Memory cleanup for disconnected components
      Object.values(peers.current).forEach(pc => pc.close());
      peers.current = {};
      Object.values(audioRefs.current).forEach(audio => {
          audio.pause();
          audio.srcObject = null;
          if (audio.parentNode) audio.parentNode.removeChild(audio);
      });
      audioRefs.current = {};
    };
  }, [socket, myPlayerId, roomId]);

  return { micEnabled, toggleMic };
}
