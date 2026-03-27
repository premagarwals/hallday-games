// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/PhotoCapture.jsx
import React, { useRef, useState, useEffect } from 'react';
import { useGame } from '../App.jsx';

export default function PhotoCapture({ roomState, result, onCancel, socket: socketProp }) {
  const gameCtx = useGame();
  const socket = socketProp ?? gameCtx?.socket;
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStreaming(true);
      }
    } catch (err) {
      setError('Camera access denied. Please allow camera and try again.');
    }
  }

  function stopCamera() {
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach(t => t.stop());
  }

  function snap() {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const W = 1280, H = 720;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Draw video frame
    ctx.drawImage(video, 0, 0, W, H);

    // Party frame: gradient border
    const borderSize = 18;
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    gradient.addColorStop(0, '#ff006e');
    gradient.addColorStop(0.33, '#00d4ff');
    gradient.addColorStop(0.66, '#bf5af2');
    gradient.addColorStop(1, '#ffbe0b');
    ctx.strokeStyle = gradient;
    ctx.lineWidth = borderSize * 2;
    ctx.strokeRect(0, 0, W, H);

    // Confetti dots
    const confettiColors = ['#ff006e', '#00d4ff', '#ffbe0b', '#06d6a0', '#bf5af2'];
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = confettiColors[i % confettiColors.length];
      const x = Math.random() * W;
      const y = Math.random() * H;
      const r = 4 + Math.random() * 8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Game logo top-left
    ctx.font = 'bold 36px "Bebas Neue", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(20, 20, 240, 50);
    ctx.fillStyle = '#00d4ff';
    ctx.fillText('PATEL HALL DAY', 30, 58);

    // Score card bottom
    const players = roomState?.players || [];
    const scores = result?.scores || {};
    const sorted = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

    const cardH = 30 + sorted.length * 32 + 60;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(20, H - cardH - 20, 300, cardH);

    ctx.font = 'bold 22px "Bebas Neue", sans-serif';
    ctx.fillStyle = '#ffbe0b';
    ctx.fillText('SCORES', 35, H - cardH - 20 + 30);

    ctx.font = '18px system-ui, sans-serif';
    sorted.forEach((p, i) => {
      ctx.fillStyle = '#fff';
      ctx.fillText(`${i + 1}. ${p.nickname}`, 35, H - cardH - 20 + 55 + i * 32);
      ctx.fillStyle = '#ffbe0b';
      ctx.fillText(`${scores[p.id] ?? 0}pts`, 220, H - cardH - 20 + 55 + i * 32);
    });

    // Hashtags
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(W - 340, H - 60, 320, 40);
    ctx.fillStyle = '#06d6a0';
    ctx.fillText('#patelhallday  #B113  #B108', W - 335, H - 32);

    // Watermark
    ctx.font = 'bold 28px "Bebas Neue", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 12);
    ctx.textAlign = 'center';
    ctx.fillText('PATEL HALL DAY 2026', 0, 0);
    ctx.restore();

    setCaptured(true);
    stopCamera();
  }

  function retake() {
    setCaptured(false);
    startCamera();
  }

  async function upload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setUploading(true);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    socket.emit('photo_ready', { imageData });
    setUploading(false);
  }

  if (error) {
    return (
      <div className="page center-screen">
        <div className="card animate-slide-up" style={{ maxWidth: '400px', textAlign: 'center' }}>
          <p style={{ color: 'var(--neon-pink)', marginBottom: '1.5rem' }}>{error}</p>
          <button className="btn btn-secondary" onClick={onCancel}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ background: '#000' }}>
      <div style={{ position: 'relative', width: '100%', maxHeight: '60vh', overflow: 'hidden' }}>
        <video
          ref={videoRef}
          style={{
            width: '100%',
            display: captured ? 'none' : 'block',
            transform: 'scaleX(-1)',
          }}
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            display: captured ? 'block' : 'none',
          }}
        />
        {!streaming && !captured && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.8)', color: 'var(--text-dim)',
          }}>
            Starting camera...
          </div>
        )}
      </div>

      <div style={{ padding: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {!captured ? (
          <>
            <button
              className="btn btn-primary"
              style={{ fontSize: '1.3rem', minWidth: '150px' }}
              onClick={snap}
              disabled={!streaming}
            >
              Snap!
            </button>
            <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          </>
        ) : (
          <>
            <button
              className="btn btn-green"
              style={{ fontSize: '1.1rem', minWidth: '150px' }}
              onClick={upload}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Use This Photo'}
            </button>
            <button className="btn btn-secondary" onClick={retake}>Retake</button>
            <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          </>
        )}
      </div>

      <div style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
        Party frame will be added automatically!
      </div>
    </div>
  );
}
