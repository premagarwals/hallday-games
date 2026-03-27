// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/InvitePage.jsx
import React from 'react';

const GAMES = [
  { name: 'Bomb Defuse',          desc: 'Cooperate or explode. No pressure.',         color: 'var(--neon-pink)' },
  { name: 'One Car Many Drivers', desc: 'One car. Four strangers. Zero coordination.', color: 'var(--neon-yellow)' },
  { name: '1 vs Many Snake',      desc: 'Be the snake. Hunt your friends.',            color: 'var(--neon-green)' },
  { name: 'Direction Chaos',      desc: 'Navigate a maze with scrambled controls.',    color: 'var(--neon-purple)' },
];

const VIBES = ['Games', 'Chaos', 'Screaming', 'Fun', 'Betrayal', 'Panic', 'Laughs', 'Mayhem'];

export default function InvitePage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', overflowX: 'hidden' }}>

      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: '-10%', left: '-10%', width: '60%', height: '60%', background: 'radial-gradient(circle, rgba(255,0,110,0.08) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.07) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: '40%', right: '5%', width: '30%', height: '30%', background: 'radial-gradient(circle, rgba(191,90,242,0.06) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* ── Hero ── */}
        <div style={{ padding: '3.5rem 1.5rem 2rem', textAlign: 'center' }}>

          {/* Pre-title */}
          <div style={{
            display: 'inline-block',
            padding: '0.3rem 1rem',
            border: '1px solid rgba(255,190,11,0.4)',
            borderRadius: '999px',
            color: 'var(--neon-yellow)',
            fontSize: '0.75rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: '1.5rem',
            background: 'rgba(255,190,11,0.06)',
          }}>
            You are heartfully invited
          </div>

          {/* Main title */}
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(5rem, 20vw, 10rem)',
            lineHeight: 0.82,
            margin: '0 0 0.75rem',
            letterSpacing: '0.02em',
          }}>
            <span style={{ color: 'var(--neon-pink)', textShadow: '0 0 60px rgba(255,0,110,0.6), 0 0 120px rgba(255,0,110,0.2)' }}>PATEL</span>
            <br />
            <span style={{ color: '#ffffff' }}>HALL</span>
            <br />
            <span style={{ color: 'var(--neon-cyan)', textShadow: '0 0 60px rgba(0,212,255,0.6), 0 0 120px rgba(0,212,255,0.2)' }}>DAY</span>
          </h1>

          {/* Room number */}
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2.5rem, 10vw, 5rem)',
            color: 'var(--neon-yellow)',
            textShadow: '0 0 40px rgba(255,190,11,0.7)',
            letterSpacing: '0.15em',
            marginBottom: '2rem',
          }}>
            2026
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', maxWidth: '340px', margin: '0 auto 2rem' }}>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.2))' }} />
            <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Room B113</div>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to left, transparent, rgba(255,255,255,0.2))' }} />
          </div>

          {/* Invitation text */}
          <div style={{
            maxWidth: '420px',
            margin: '0 auto 2.5rem',
            fontSize: '1rem',
            lineHeight: 1.8,
            color: 'var(--text-dim)',
          }}>
            Join us for a night of{' '}
            {VIBES.map((v, i) => (
              <span key={v}>
                <span style={{
                  color: ['var(--neon-pink)', 'var(--neon-cyan)', 'var(--neon-yellow)', 'var(--neon-green)', 'var(--neon-purple)', 'var(--neon-pink)', 'var(--neon-cyan)', 'var(--neon-yellow)'][i],
                  fontWeight: 700,
                }}>{v}</span>
                {i < VIBES.length - 1 ? ', ' : '.'}
              </span>
            ))}
            {' '}Bring your phone. Leave your dignity.
          </div>

          {/* Date & Time card */}
          <div style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.1rem',
            padding: '1.25rem 2.5rem',
            background: 'var(--surface)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 'var(--radius)',
            marginBottom: '2.5rem',
            boxShadow: '0 0 40px rgba(0,0,0,0.4)',
          }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
              When
            </div>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1.6rem, 6vw, 2.4rem)',
              color: 'var(--neon-green)',
              textShadow: '0 0 20px rgba(6,214,160,0.5)',
              letterSpacing: '0.08em',
              lineHeight: 1.1,
            }}>
              8:00 PM
            </div>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.1rem',
              color: 'var(--text)',
              letterSpacing: '0.06em',
            }}>
              Patel Hall · B113
            </div>
          </div>

          {/* Hosts */}
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
              Hosted by
            </div>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(1rem, 3.5vw, 1.5rem)',
              color: 'var(--text)',
              letterSpacing: '0.04em',
              lineHeight: 1.5,
            }}>
              Prem Agarwal
              <span style={{ color: 'var(--text-dim)', margin: '0 0.5rem' }}>·</span>
              Tusharanshu Pandey
              <span style={{ color: 'var(--text-dim)', margin: '0 0.5rem' }}>·</span>
              Aryan Kumar Singh
            </div>
          </div>

          {/* Vibes / hashtags */}
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {['#patelhallday', '#B113', '#B108', '#2026'].map(tag => (
              <span key={tag} style={{
                padding: '0.2rem 0.7rem',
                background: 'var(--surface)',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--text-dim)',
                fontSize: '0.78rem',
                letterSpacing: '0.05em',
              }}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* ── Divider ── */}
        <div style={{ height: '1px', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)', margin: '0 1.5rem' }} />

        {/* ── What awaits ── */}
        <div style={{ padding: '3rem 1.5rem 1.5rem', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(1.8rem, 6vw, 2.8rem)',
            color: 'var(--neon-cyan)',
            letterSpacing: '0.06em',
            marginBottom: '0.5rem',
            textShadow: '0 0 30px rgba(0,212,255,0.4)',
          }}>
            WHAT AWAITS
          </div>
          <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '2rem' }}>
            4 games. All played on your phone. All designed to destroy friendships.
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {GAMES.map((game, i) => (
              <div key={game.name} className="card" style={{
                borderLeft: `3px solid ${game.color}`,
                borderTop: 'none',
                borderRight: 'none',
                borderBottom: 'none',
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.9rem 1.2rem',
                textAlign: 'left',
              }}>
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.8rem',
                  color: game.color,
                  minWidth: '2rem',
                  textAlign: 'center',
                  opacity: 0.8,
                }}>
                  {i + 1}
                </div>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.15rem',
                    color: game.color,
                    letterSpacing: '0.04em',
                  }}>
                    {game.name}
                  </div>
                  <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: '0.1rem' }}>
                    {game.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── How to join ── */}
        <div style={{ padding: '2rem 1.5rem', maxWidth: '520px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(1.4rem, 5vw, 2rem)',
            color: 'var(--neon-yellow)',
            letterSpacing: '0.06em',
            marginBottom: '1rem',
          }}>
            HOW TO PLAY
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', textAlign: 'left' }}>
            {[
              { step: '01', text: 'Show up to B113 at 8:00 PM with your phone' },
              { step: '02', text: 'Connect to the same Wi-Fi as the game server' },
              { step: '03', text: 'Scan the QR code on the big screen' },
              { step: '04', text: 'Pick a game, enter your name, ready up' },
              { step: '05', text: 'Survive. Or don\'t. Either way it\'s funny.' },
            ].map(({ step, text }) => (
              <div key={step} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '1rem',
                padding: '0.75rem 1rem',
                background: 'var(--surface)',
                borderRadius: 'var(--radius)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}>
                <span style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.1rem',
                  color: 'var(--neon-purple)',
                  minWidth: '2rem',
                  lineHeight: 1.4,
                }}>{step}</span>
                <span style={{ color: 'var(--text-dim)', fontSize: '0.88rem', lineHeight: 1.5 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <div style={{ textAlign: 'center', padding: '2rem 1.5rem 4rem', color: 'var(--text-dim)', fontSize: '0.78rem', lineHeight: 2.2 }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1rem',
            color: 'rgba(255,255,255,0.15)',
            letterSpacing: '0.1em',
            marginBottom: '0.5rem',
          }}>
            PATEL HALL DAY 2026
          </div>
          <div>Powered by chaos and questionable decisions</div>
          <div>B113 · B108 · Hall Day</div>
        </div>

      </div>
    </div>
  );
}
