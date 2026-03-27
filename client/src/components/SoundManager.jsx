// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/SoundManager.jsx
import { useEffect, useRef } from 'react';
import { useGame } from '../App.jsx';

function createAudioContext() {
  try {
    return new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return null;
  }
}

function playTone(ctx, freq, type, duration, gainVal = 0.3, startTime = 0) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);
  osc.start(ctx.currentTime + startTime);
  osc.stop(ctx.currentTime + startTime + duration);
}

function playNoise(ctx, duration, gainVal = 0.2) {
  if (!ctx) return;
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  source.stop(ctx.currentTime + duration);
}

const soundHandlers = {
  defuse(ctx) {
    playTone(ctx, 400, 'sine', 0.1);
    playTone(ctx, 600, 'sine', 0.1, 0.3, 0.12);
    playTone(ctx, 800, 'sine', 0.15, 0.4, 0.25);
  },
  explosion(ctx) {
    playNoise(ctx, 0.8, 0.5);
    playTone(ctx, 80, 'sawtooth', 0.5, 0.4);
  },
  panic(ctx) {
    for (let i = 0; i < 6; i++) {
      playTone(ctx, 880, 'square', 0.1, 0.3, i * 0.18);
    }
  },
  win(ctx) {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => playTone(ctx, f, 'sine', 0.3, 0.4, i * 0.15));
  },
  correct(ctx) {
    playTone(ctx, 600, 'sine', 0.15, 0.3);
    playTone(ctx, 900, 'sine', 0.1, 0.3, 0.18);
  },
  wrong(ctx) {
    playTone(ctx, 200, 'sawtooth', 0.3, 0.4);
    playTone(ctx, 150, 'sawtooth', 0.2, 0.3, 0.3);
  },
  tick(ctx) {
    playTone(ctx, 1200, 'square', 0.05, 0.1);
  },
};

// Accept optional socket prop. If provided, use it directly.
// Otherwise fall back to useGame().socket for backward compatibility.
export default function SoundManager({ socket: socketProp }) {
  const gameCtx = useGame();
  const socket = socketProp ?? gameCtx?.socket;
  const audioCtxRef = useRef(null);

  useEffect(() => {
    function initOnInteraction() {
      if (!audioCtxRef.current) {
        audioCtxRef.current = createAudioContext();
      }
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    }

    document.addEventListener('click', initOnInteraction, { once: false });
    document.addEventListener('touchstart', initOnInteraction, { once: false });

    return () => {
      document.removeEventListener('click', initOnInteraction);
      document.removeEventListener('touchstart', initOnInteraction);
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    function handleSoundTrigger(data) {
      const soundType = typeof data === 'string' ? data : data?.soundType;
      if (!audioCtxRef.current) {
        audioCtxRef.current = createAudioContext();
      }
      const ctx = audioCtxRef.current;
      if (ctx?.state === 'suspended') ctx.resume();
      const handler = soundHandlers[soundType];
      if (handler) handler(ctx);
    }

    socket.on('sound_trigger', handleSoundTrigger);
    return () => socket.off('sound_trigger', handleSoundTrigger);
  }, [socket]);

  return null;
}
