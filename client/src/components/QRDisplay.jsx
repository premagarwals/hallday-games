import React, { useEffect, useState } from 'react';

export default function QRDisplay({ size = 200 }) {
  const [qrData, setQrData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/qr')
      .then(r => r.json())
      .then(data => setQrData(data))
      .catch(() => setError('QR unavailable'));
  }, []);

  if (error) {
    return (
      <div style={{ padding: '1rem', color: 'var(--text-dim)', textAlign: 'center' }}>
        {error}
      </div>
    );
  }

  if (!qrData) {
    return (
      <div style={{
        width: size, height: size,
        background: 'var(--surface)',
        borderRadius: 'var(--radius)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-dim)',
      }}>
        Loading QR...
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        display: 'inline-block',
        padding: '12px',
        background: '#fff',
        borderRadius: 'var(--radius)',
        boxShadow: '0 0 30px rgba(0, 212, 255, 0.4)',
      }}>
        <img src={qrData.qr} alt="QR Code" width={size} height={size} />
      </div>
      <div style={{ marginTop: '0.75rem', color: 'var(--neon-cyan)', fontSize: '0.9rem', wordBreak: 'break-all' }}>
        {qrData.url}
      </div>
    </div>
  );
}
