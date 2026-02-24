import React, { useState, useEffect, useRef, useCallback } from 'react';

// ============================================================
// LAPLACE ARCADE — CRAFTFINANCE GAME
// Tetris-themed HFT trading firm simulation game
// ============================================================

const COLORS = ['#FF006E', '#8338EC', '#3A86FF', '#06FFA5', '#FFBE0B'];

// ============================================================
// SFX ONLY — no BGM in this component (BGM handled globally)
// ============================================================
function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null);

  const init = useCallback(() => {
    if (ctxRef.current) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    ctxRef.current = new AC();
  }, []);

  const playSfx = useCallback((freq: number, dur = 0.12, vol = 0.25) => {
    init();
    const ctx = ctxRef.current; if (!ctx) return;
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = 'square'; osc.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }, [init]);

  return { init, playSfx };
}

// ============================================================
// TETRIS BLOCK COMPONENT
// ============================================================
const TBlock: React.FC<{ color: string; size?: number; style?: React.CSSProperties }> = ({ color, size = 16, style }) => (
  <div style={{
    width: size, height: size, background: color,
    boxShadow: `inset -${size/5}px -${size/5}px 0 rgba(0,0,0,0.5), inset ${size/5}px ${size/5}px 0 rgba(255,255,255,0.3), 0 0 ${size/2}px ${color}88`,
    border: '1px solid rgba(0,0,0,0.5)', imageRendering: 'pixelated', flexShrink: 0, ...style
  }} />
);

// Floating tetris blocks in background
const FloatingBlocks: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
    {COLORS.map((c, i) => (
      <div key={i} style={{
        position: 'absolute',
        left: `${10 + i * 18}%`,
        top: `${5 + (i % 3) * 25}%`,
        animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
        animationDelay: `${i * 0.4}s`,
        opacity: 0.15,
      }}>
        <TBlock color={c} size={20 + (i % 3) * 8} />
      </div>
    ))}
    {COLORS.map((c, i) => (
      <div key={`r${i}`} style={{
        position: 'absolute',
        right: `${8 + i * 15}%`,
        top: `${15 + (i % 4) * 18}%`,
        animation: `float ${2.5 + i * 0.6}s ease-in-out infinite`,
        animationDelay: `${i * 0.6 + 0.3}s`,
        opacity: 0.1,
      }}>
        <TBlock color={COLORS[(i + 2) % COLORS.length]} size={12 + (i % 2) * 6} />
      </div>
    ))}
  </div>
);

// ============================================================
// PIXEL BUTTON
// ============================================================
const PixelBtn: React.FC<{
  color?: string; children: React.ReactNode; onClick: () => void;
  disabled?: boolean; small?: boolean; style?: React.CSSProperties;
}> = ({ color = '#8338EC', children, onClick, disabled, small, style }) => {
  const dark = color === '#FF006E' ? '#8B0040' : color === '#06FFA5' ? '#048F5F' : color === '#FFBE0B' ? '#A07000' : color === '#3A86FF' ? '#1A5ACC' : '#4A1B9E';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: "'Press Start 2P', cursive",
        background: disabled ? '#222' : `linear-gradient(180deg, ${color} 0%, ${dark} 100%)`,
        border: '4px solid #000',
        boxShadow: disabled ? '0 3px 0 #111' : `0 6px 0 ${dark}, 0 0 15px ${color}66`,
        color: disabled ? '#555' : '#fff',
        padding: small ? '8px 14px' : '14px 24px',
        fontSize: small ? '0.55rem' : '0.65rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.1s',
        letterSpacing: '1px',
        ...style,
      }}
    >
      {children}
    </button>
  );
};

// ============================================================
// INFO CALLBOX
// ============================================================
const CallBox: React.FC<{ text: string; color?: string; onClose: () => void; style?: React.CSSProperties }> = ({
  text, color = '#06FFA5', onClose, style
}) => (
  <div style={{
    position: 'absolute',
    background: 'rgba(0,0,0,0.92)',
    border: `2px solid ${color}`,
    boxShadow: `0 0 12px ${color}55`,
    padding: '10px 32px 10px 12px',
    maxWidth: 280,
    zIndex: 200,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: '#e0e0f0',
    lineHeight: 1.6,
    ...style,
  }}>
    <button
      onClick={onClose}
      style={{
        position: 'absolute', top: 4, right: 6,
        background: 'none', border: 'none', color, cursor: 'pointer',
        fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem',
      }}
    >✕</button>
    <span style={{ color, fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem' }}>SYS // </span>
    {text}
  </div>
);

// ============================================================
// DIALOGUE BOX — Tetris arcade style
// ============================================================
const DialogueBox: React.FC<{
  npcName: string; npcColor: string; lines: string[];
  onNext: () => void; portrait: string;
}> = ({ npcName, npcColor, lines, onNext, portrait }) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const cur = lines[lineIdx] || '';

  useEffect(() => { setCharIdx(0); }, [lineIdx]);
  useEffect(() => {
    if (charIdx < cur.length) {
      const t = setTimeout(() => setCharIdx(c => c + 1), 20);
      return () => clearTimeout(t);
    }
  }, [charIdx, cur]);

  const advance = () => {
    if (charIdx < cur.length) { setCharIdx(cur.length); return; }
    if (lineIdx < lines.length - 1) setLineIdx(l => l + 1);
    else onNext();
  };

  return (
    <div
      onClick={advance}
      style={{ cursor: 'pointer', userSelect: 'none', position: 'relative' }}
    >
      {/* Name tag */}
      <div style={{
        display: 'inline-block',
        background: '#000',
        border: `3px solid ${npcColor}`,
        borderBottom: 'none',
        padding: '3px 10px',
        marginBottom: 0,
      }}>
        <span style={{ color: npcColor, fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', letterSpacing: 1 }}>{npcName}</span>
      </div>
      {/* Main box */}
      <div style={{
        background: 'rgba(0,0,0,0.92)',
        border: `3px solid ${npcColor}`,
        boxShadow: `0 0 20px ${npcColor}55`,
        padding: '12px 14px 10px',
        display: 'flex', gap: 12, alignItems: 'flex-start',
        minHeight: 70,
      }}>
        {/* Portrait */}
        <div style={{
          width: 44, height: 44, flexShrink: 0,
          background: 'rgba(0,0,0,0.7)',
          border: `2px solid ${npcColor}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 24,
          boxShadow: `0 0 10px ${npcColor}44`,
        }}>{portrait}</div>
        {/* Text */}
        <div style={{ flex: 1, fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color: '#e0e0f0', lineHeight: 2, whiteSpace: 'pre-wrap', minHeight: 36 }}>
          {cur.slice(0, charIdx)}
          {charIdx < cur.length && <span style={{ animation: 'blink-cursor 1s step-end infinite', color: npcColor }}>▌</span>}
        </div>
      </div>
      {/* Prompt */}
      <div style={{ background: '#000', border: `3px solid ${npcColor}`, borderTop: 'none', textAlign: 'right', padding: '3px 10px' }}>
        <span style={{ color: npcColor, fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', animation: 'blink-cursor 0.8s step-end infinite' }}>
          {lineIdx < lines.length - 1 ? '▼ CONTINUE' : '▼ PRESS A'}
        </span>
      </div>
    </div>
  );
};

// ============================================================
// HUD STATUS BAR
// ============================================================
const StatusBar: React.FC<{ questIdx: number; exp: number; maxExp: number; city: string; onExit: () => void }> = ({
  questIdx, exp, maxExp, city, onExit
}) => {
  const cityLabel: Record<string, string> = { nyc: '🗽 NEW YORK', hk: '🏙 HONG KONG', mum: '🌆 MUMBAI' };
  const pct = Math.min(100, (exp / maxExp) * 100);
  const expColor = pct > 60 ? '#06FFA5' : pct > 30 ? '#FFBE0B' : '#FF006E';
  return (
    <div style={{
      background: 'rgba(0,0,0,0.9)',
      borderBottom: '3px solid #8338EC',
      boxShadow: '0 4px 20px rgba(131,56,236,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '6px 12px', gap: 8, flexShrink: 0, zIndex: 10, position: 'relative',
    }}>
      {/* Left: back button + firm name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onExit}
          style={{
            fontFamily: "'Press Start 2P', cursive",
            fontSize: '0.5rem',
            background: 'rgba(0,0,0,0.8)',
            border: '2px solid #FFBE0B',
            color: '#FFBE0B',
            padding: '3px 8px',
            cursor: 'pointer',
            boxShadow: '0 0 6px rgba(255,190,11,0.4)',
            letterSpacing: '1px',
          }}
        >← BACK</button>
        <div style={{
          background: '#FF006E', padding: '3px 8px',
          border: '2px solid #000', fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: '#fff',
          boxShadow: '0 0 8px #FF006E88',
        }}>CRAFTFINANCE</div>
        <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: '#FFBE0B' }}>{cityLabel[city] || 'NYC'}</span>
      </div>
      {/* Center: EXP bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>TRADER_EXP</span>
        <div style={{ width: 80, height: 6, background: '#111', border: '2px solid #333' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: expColor, transition: 'width 0.6s', boxShadow: `0 0 6px ${expColor}` }} />
        </div>
        <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color: expColor }}>{exp}</span>
      </div>
      {/* Right: quest progress */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>CASE</span>
        <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#FFBE0B' }}>{Math.min(questIdx + 1, 8)}/8</span>
        <div style={{ display: 'flex', gap: 2 }}>
          {Array(8).fill(0).map((_, i) => (
            <div key={i} style={{
              width: 5, height: 5,
              background: i < questIdx ? '#FFBE0B' : i === questIdx ? '#06FFA5' : '#222',
              border: '1px solid #000',
            }} />
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// MINI-GAME SHELL
// ============================================================
const MiniGameShell: React.FC<{
  title: string; concept: string; formula: string; children: React.ReactNode; color?: string;
}> = ({ title, concept, formula, children, color = '#06FFA5' }) => (
  <div style={{
    background: 'rgba(0,0,0,0.85)',
    border: `3px solid ${color}`,
    boxShadow: `0 0 20px ${color}44`,
    overflow: 'hidden',
  }}>
    {/* Header */}
    <div style={{
      background: 'rgba(0,0,0,0.8)',
      borderBottom: `2px solid ${color}`,
      padding: '6px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    }}>
      <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color, textShadow: `0 0 8px ${color}` }}>{title}</span>
      <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>{concept}</span>
    </div>
    {/* Formula bar */}
    <div style={{ background: 'rgba(0,0,0,0.6)', borderBottom: `1px solid ${color}44`, padding: '4px 12px' }}>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", color, fontSize: '0.85rem' }}>{formula}</span>
    </div>
    <div style={{ padding: '10px 12px' }}>{children}</div>
  </div>
);

// ============================================================
// THEORY CARD — shown at key moments
// ============================================================
const TheoryCard: React.FC<{ title: string; concept: string; formula: string; explain: string; color?: string; onClose: () => void }> = ({
  title, concept, formula, explain, color = '#3A86FF', onClose
}) => (
  <div style={{
    background: 'rgba(0,0,0,0.95)',
    border: `3px solid ${color}`,
    boxShadow: `0 0 30px ${color}55`,
    padding: '20px',
    position: 'relative',
    maxWidth: 500,
  }}>
    <button onClick={onClose} style={{
      position: 'absolute', top: 8, right: 8,
      background: 'none', border: `2px solid ${color}`, color,
      fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', cursor: 'pointer', padding: '2px 6px',
    }}>✕</button>
    <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color, letterSpacing: '3px', marginBottom: 6 }}>THEORY CARD</div>
    <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.8rem', color: '#fff', marginBottom: 10 }}>{title}</div>
    <div style={{
      background: 'rgba(0,0,0,0.7)',
      border: `2px solid ${color}`,
      padding: '10px', textAlign: 'center',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '1rem', color,
      marginBottom: 10,
      boxShadow: `0 0 10px ${color}33`,
    }}>{formula}</div>
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#ccc', lineHeight: 1.7 }}>
      <span style={{ color, fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem' }}>// HFT USE: </span>{concept}
    </div>
    <div style={{ marginTop: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: '#8b8baa', lineHeight: 1.6 }}>{explain}</div>
  </div>
);

// ============================================================
// MINI GAMES
// ============================================================

// LAPLACE FILTER
function LaplaceGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [alpha, setAlpha] = useState(10);
  const [showTheory, setShowTheory] = useState(true);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);
  const snr = alpha < 28 ? Math.round((0.28 - alpha / 100) * 357) : Math.max(0, Math.round((alpha / 100 - 0.28) * -200 + 57));
  const solved = snr > 55 && alpha < 28;

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const a = alpha / 100;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 100);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 100); ctx.stroke(); }
      for (let gy = 0; gy < 100; gy += 25) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(380, gy); ctx.stroke(); }
      ctx.strokeStyle = '#FF006E'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = 0; x < 380; x++) {
        const tm = (x / 380) * 8 * Math.PI + t * 0.025;
        const y = 50 - Math.sin(tm) * 22 - (Math.sin(tm * 11.3) * 12 + Math.cos(tm * 7.7) * 8);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = '#06FFA5'; ctx.lineWidth = 2.5;
      ctx.shadowColor = '#06FFA5'; ctx.shadowBlur = 6;
      ctx.beginPath();
      let prev = 50;
      for (let x = 0; x < 380; x++) {
        const tm = (x / 380) * 8 * Math.PI + t * 0.025;
        const raw = 50 - Math.sin(tm) * 22;
        const filtered = prev * (1 - a) + raw * a;
        x === 0 ? ctx.moveTo(x, filtered) : ctx.lineTo(x, filtered);
        prev = filtered;
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFBE0B'; ctx.font = "7px 'Press Start 2P', monospace";
      ctx.fillText(`H(s) = 1/(s+${(1 / (a + 0.001)).toFixed(1)})  SNR: ${Math.max(0, snr)}%`, 4, 12);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [alpha, snr]);

  return (
    <MiniGameShell title="LAPLACE FILTER TERMINAL" concept="Laplace" formula="ℒ{f(t)} = F(s) = ∫₀^∞ e^(−st)f(t)dt" color="#06FFA5">
      {showTheory && (
        <TheoryCard
          title="THEORY 1: LAPLACE TRANSFORM"
          concept="Market Velocity Filter"
          formula="ℒ{f(t)} = F(s) = ∫₀^∞ e^(-st) f(t) dt"
          explain="s = σ + jω. Converts noisy tick data into frequency domain. Apply H(s) = 1/(s+a) as a low-pass filter. Low α = smooth but lagging. High α = responsive but noisy."
          color="#06FFA5"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={100} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>α=0</span>
          <input type="range" min={1} max={80} value={alpha} onChange={e => { setAlpha(Number(e.target.value)); playSfx(400); }} style={{ flex: 1, accentColor: '#06FFA5' }} />
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>α=1</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 12, fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem' }}>
            <span><span style={{ color: '#FF006E' }}>■</span> RAW</span>
            <span><span style={{ color: '#06FFA5' }}>■</span> FILTERED</span>
          </div>
          {solved
            ? <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>DEPLOY ▶</PixelBtn>
            : <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#FFBE0B' }}>TUNE α FOR SNR {'>'} 55%</span>
          }
        </div>
      </>}
    </MiniGameShell>
  );
}

// DIRAC DELTA
function DiracGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);
  const spikeRef = useRef(50);
  const hitsRef = useRef(0);
  const [hits, setHits] = useState(0);
  const [markers, setMarkers] = useState<{ x: number; y: number; hit: boolean }[]>([]);
  const [showTheory, setShowTheory] = useState(true);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 100);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 100); ctx.stroke(); }
      const sx = ((t * 1.8) % 360) + 10; spikeRef.current = sx;
      ctx.strokeStyle = '#FFBE0B'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = 0; x < 380; x++) { const y = 75 - Math.sin((x / 380) * 4 * Math.PI + t * 0.02) * 10; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      const alpha2 = 0.7 + Math.sin(t * 0.15) * 0.3;
      ctx.strokeStyle = `rgba(255,0,110,${alpha2})`; ctx.lineWidth = 4;
      ctx.shadowColor = '#FF006E'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(sx, 95); ctx.lineTo(sx, 10); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#FF006E';
      ctx.beginPath(); ctx.moveTo(sx, 10); ctx.lineTo(sx - 7, 26); ctx.lineTo(sx + 7, 26); ctx.fill();
      markers.forEach(m => {
        ctx.fillStyle = m.hit ? '#06FFA5' : '#FF006E';
        ctx.fillRect(m.x - 4, m.y - 4, 8, 8);
        ctx.fillStyle = '#fff'; ctx.font = '6px monospace'; ctx.fillText(m.hit ? '✓' : '✗', m.x - 3, m.y + 3);
      });
      ctx.fillStyle = '#FFBE0B'; ctx.font = "7px 'Press Start 2P', monospace";
      ctx.fillText(`WHALE IMPULSES: ${hitsRef.current}/3`, 4, 12);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [markers]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hitsRef.current >= 3) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (380 / r.width);
    const y = (e.clientY - r.top) * (100 / r.height);
    const hit = Math.abs(x - spikeRef.current) < 28;
    setMarkers(m => [...m, { x, y, hit }]);
    if (hit) { hitsRef.current += 1; setHits(hitsRef.current); playSfx(880); }
    else playSfx(300);
  };

  return (
    <MiniGameShell title="IMPULSE CAPTURE SYSTEM" concept="Dirac Delta" formula="ℒ{δ(t)} = 1  |  Instantaneous unit impulse" color="#FF006E">
      {showTheory && (
        <TheoryCard
          title="THEORY 2: DIRAC DELTA δ(t)"
          concept="Iceberg Order Detection"
          formula="ℒ{δ(t)} = 1"
          explain="An instantaneous impulse with infinite height, zero width, unit area. In HFT: a massive iceberg order hitting the order book creates a δ(t)-like liquidity shock. The system response reveals hidden depth."
          color="#FF006E"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={100} style={{ width: '100%', display: 'block', cursor: 'crosshair', imageRendering: 'pixelated' }} onClick={handleClick} />
        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: hits >= 3 ? '#06FFA5' : '#FFBE0B' }}>
            {hits >= 3 ? 'ALL 3 CAPTURED!' : 'CLICK THE RED SPIKE'}
          </span>
          {hits >= 3 && <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>ANALYZE ▶</PixelBtn>}
        </div>
      </>}
    </MiniGameShell>
  );
}

// UNIT STEP
function UnitStepGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [threshold, setThreshold] = useState(70);
  const [triggered, setTriggered] = useState(false);
  const [showTheory, setShowTheory] = useState(true);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 100);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 100); ctx.stroke(); }
      ctx.strokeStyle = triggered ? '#555' : '#06FFA5'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < 380; x++) {
        const prog = (x / 380) * 300;
        let p = prog < 80 ? 100 + Math.sin(prog * 0.3) * 2 : 100 - (prog - 80) * 0.32 + Math.sin(prog * 0.4) * 1.5;
        p = Math.max(50, p);
        const y = 100 - (p / 110) * 95;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      const thY = 100 - (threshold / 110) * 95;
      ctx.strokeStyle = triggered ? '#FF006E' : '#FFBE0B'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(0, thY); ctx.lineTo(380, thY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#FFBE0B'; ctx.font = "7px 'Press Start 2P', monospace";
      ctx.fillText(`THRESHOLD: ${threshold}%  (DROP: ${100 - threshold}%)`, 4, 12);
      ctx.fillStyle = triggered ? '#FF006E' : '#06FFA5';
      ctx.fillText(triggered ? '■ HALTED — u(t) TRIGGERED' : '▶ MARKET LIVE', 4, 95);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [threshold, triggered]);

  const throwSwitch = () => {
    if (threshold >= 88 && threshold <= 92) { setTriggered(true); playSfx(1000); }
    else playSfx(200);
  };

  return (
    <MiniGameShell title="CIRCUIT BREAKER CONSOLE" concept="Unit Step" formula="ℒ{u(t)} = 1/s  |  Permanent state shift" color="#FFBE0B">
      {showTheory && (
        <TheoryCard
          title="THEORY 3: UNIT STEP u(t)"
          concept="Circuit Breaker / Price Re-Rating"
          formula="ℒ{u(t)} = 1/s"
          explain="A permanent state change — unlike a delta impulse which is instantaneous. In HFT: FED hike, exchange halt, or news event that permanently re-rates a price. The system never returns to the previous state."
          color="#FFBE0B"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={100} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>50%</span>
          <input type="range" min={50} max={99} value={threshold} onChange={e => { setThreshold(Number(e.target.value)); playSfx(400); }} disabled={triggered} style={{ flex: 1, accentColor: '#FFBE0B' }} />
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>99%</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: threshold >= 88 && threshold <= 92 ? '#06FFA5' : '#8b8baa' }}>
            {threshold >= 88 && threshold <= 92 ? '✓ −10% RULE!' : '−10% = CIRCUIT BREAKER'}
          </span>
          {!triggered
            ? <PixelBtn color="#FF006E" small onClick={throwSwitch}>HALT MARKET</PixelBtn>
            : <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>HALTED ▶</PixelBtn>
          }
        </div>
      </>}
    </MiniGameShell>
  );
}

// LATENCY / FREQUENCY SHIFT
function LatencyGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shift, setShift] = useState(0);
  const [showTheory, setShowTheory] = useState(true);
  const TRUE_LAG = 55;
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);
  const solved = Math.abs(shift - TRUE_LAG) < 8;

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const f = (x: number, off = 0) => 50 - Math.sin(((x - off) / 380) * 6 * Math.PI + frameRef.current * 0.02) * 32;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 100);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 100); ctx.stroke(); }
      ctx.strokeStyle = '#8338EC'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x < 380; x++) { x === 0 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x)); } ctx.stroke();
      ctx.strokeStyle = '#FFBE0B'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath();
      for (let x = 0; x < 380; x++) { x === 0 ? ctx.moveTo(x, f(x, TRUE_LAG)) : ctx.lineTo(x, f(x, TRUE_LAG)); } ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#06FFA5'; ctx.lineWidth = 2;
      ctx.shadowColor = solved ? '#06FFA5' : 'none'; ctx.shadowBlur = solved ? 8 : 0;
      ctx.beginPath();
      for (let x = 0; x < 380; x++) { x === 0 ? ctx.moveTo(x, f(x, TRUE_LAG - shift)) : ctx.lineTo(x, f(x, TRUE_LAG - shift)); } ctx.stroke(); ctx.shadowBlur = 0;
      const err = Math.abs(shift - TRUE_LAG);
      ctx.fillStyle = '#FFBE0B'; ctx.font = "7px 'Press Start 2P', monospace";
      ctx.fillText(`a=${shift}  lag=${TRUE_LAG}  err=${err}`, 4, 12);
      ctx.fillStyle = err < 8 ? '#06FFA5' : '#FF006E';
      ctx.fillText(err < 8 ? 'ALIGNED!' : 'MISALIGNED', 4, 95);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [shift, solved]);

  return (
    <MiniGameShell title="LATENCY COMPENSATION LAB" concept="Freq. Shift" formula="ℒ{e^(at)f(t)} = F(s−a)  |  s-domain shift" color="#8338EC">
      {showTheory && (
        <TheoryCard
          title="THEORY 4: FREQUENCY SHIFTING"
          concept="Network Latency Compensation"
          formula="ℒ{e^(at)f(t)} = F(s−a)"
          explain="If market data is delayed by 'a' milliseconds, shifting the s-domain model by 'a' compensates. Co-located HFT servers have ~0ms lag. Remote traders have 50−200ms lag — this theorem quantifies the alpha erosion."
          color="#8338EC"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={100} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'flex', gap: 12, fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', margin: '4px 0' }}>
          <span><span style={{ color: '#8338EC' }}>■</span> TRUE</span>
          <span><span style={{ color: '#FFBE0B' }}>--</span> STALE</span>
          <span><span style={{ color: '#06FFA5' }}>■</span> COMPENSATED</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>a=0</span>
          <input type="range" min={0} max={110} value={shift} onChange={e => { setShift(Number(e.target.value)); playSfx(400); }} style={{ flex: 1, accentColor: '#8338EC' }} />
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>a=110</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: solved ? '#06FFA5' : '#FFBE0B' }}>
            {solved ? 'SIGNALS SYNCED!' : 'ALIGN GREEN TO PURPLE'}
          </span>
          {solved && <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>SYNC ▶</PixelBtn>}
        </div>
      </>}
    </MiniGameShell>
  );
}

// CONVOLUTION
function ConvolutionGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fFreq, setFFreq] = useState(2);
  const [gDecay, setGDecay] = useState(30);
  const [computed, setComputed] = useState(false);
  const [showTheory, setShowTheory] = useState(true);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 120);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 120); ctx.stroke(); }
      ctx.strokeStyle = '#FFBE0B'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = 0; x < 175; x++) { const y = 32 - Math.sin((x / 175) * fFreq * Math.PI * 2 + t * 0.02) * 20; x === 0 ? ctx.moveTo(x + 4, y) : ctx.lineTo(x + 4, y); } ctx.stroke();
      ctx.strokeStyle = '#3A86FF'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = 0; x < 175; x++) { const y = 32 - Math.exp(-x / gDecay) * 26; x === 0 ? ctx.moveTo(x + 197, y + 4) : ctx.lineTo(x + 197, y + 4); } ctx.stroke();
      ctx.fillStyle = '#FF006E'; ctx.font = 'bold 14px monospace'; ctx.fillText('✕', 183, 36);
      ctx.fillStyle = '#FFBE0B'; ctx.font = "6px 'Press Start 2P', monospace"; ctx.fillText('f(t) ORDER', 4, 10);
      ctx.fillStyle = '#3A86FF'; ctx.fillText('g(t) DEPTH', 198, 10);
      if (computed) {
        ctx.strokeStyle = '#FF006E'; ctx.lineWidth = 2.5;
        ctx.shadowColor = '#FF006E'; ctx.shadowBlur = 6;
        ctx.beginPath();
        for (let x = 0; x < 374; x++) {
          const tm = (x / 374) * 4 * Math.PI + t * 0.02;
          const y = 95 - Math.sin(tm * fFreq) * 14 * Math.exp(-x / (gDecay * 5 + 60));
          x === 0 ? ctx.moveTo(x + 3, y) : ctx.lineTo(x + 3, y);
        }
        ctx.stroke(); ctx.shadowBlur = 0;
        ctx.fillStyle = '#FF006E'; ctx.font = "6px 'Press Start 2P', monospace"; ctx.fillText('F(s)·G(s) = PRICE IMPACT [O(1)]', 4, 70);
      } else {
        ctx.fillStyle = '#444'; ctx.font = "6px 'Press Start 2P', monospace"; ctx.fillText('→ Press MULTIPLY to compute', 4, 75);
      }
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [fFreq, gDecay, computed]);

  return (
    <MiniGameShell title="CONVOLUTION ENGINE" concept="Convolution Theorem" formula="ℒ{f(t)✱g(t)} = F(s)·G(s)  |  O(n²)→O(1)" color="#3A86FF">
      {showTheory && (
        <TheoryCard
          title="THEORY 5: CONVOLUTION THEOREM"
          concept="Price Impact Prediction"
          formula="ℒ{f(t) ✱ g(t)} = F(s) · G(s)"
          explain="Time-domain convolution is O(n²) — too slow for HFT. But in the s-domain, convolution becomes O(1) multiplication! Order Flow ✱ Market Depth = Price Impact. The transform makes this computable in microseconds."
          color="#3A86FF"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={120} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '6px 0' }}>
          <div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#FFBE0B', marginBottom: 3 }}>ORDER INTENSITY: {fFreq}</div>
            <input type="range" min={1} max={6} value={fFreq} onChange={e => { setFFreq(Number(e.target.value)); playSfx(400); }} style={{ width: '100%', accentColor: '#FFBE0B' }} />
          </div>
          <div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#3A86FF', marginBottom: 3 }}>MKT DEPTH τ: {gDecay}</div>
            <input type="range" min={5} max={80} value={gDecay} onChange={e => { setGDecay(Number(e.target.value)); playSfx(400); }} style={{ width: '100%', accentColor: '#3A86FF' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>
            {computed ? 'IMPACT COMPUTED O(1)!' : 'CONFIGURE THEN MULTIPLY'}
          </span>
          {!computed
            ? <PixelBtn color="#FFBE0B" small onClick={() => { setComputed(true); playSfx(880); }}>✕ MULTIPLY</PixelBtn>
            : <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>CONFIRM ▶</PixelBtn>
          }
        </div>
      </>}
    </MiniGameShell>
  );
}

// POLES / STABILITY
function PolesGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [poles, setPoles] = useState([{ id: 0, re: 0.8, im: 1.5 }, { id: 1, re: 0.4, im: -1.2 }, { id: 2, re: 1.1, im: 0.3 }]);
  const [dragging, setDragging] = useState<number | null>(null);
  const [showTheory, setShowTheory] = useState(true);
  const SC = 40; const CX = 190; const CY = 80;
  const solved = poles.every(p => p.re < -0.1);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 160);
    ctx.fillStyle = 'rgba(255,0,110,0.07)'; ctx.fillRect(CX, 0, 380 - CX, 160);
    ctx.fillStyle = 'rgba(6,255,165,0.05)'; ctx.fillRect(0, 0, CX, 160);
    ctx.strokeStyle = 'rgba(131,56,236,0.2)'; ctx.lineWidth = 1;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(CX + i * SC, 0); ctx.lineTo(CX + i * SC, 160); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, CY + i * SC); ctx.lineTo(380, CY + i * SC); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, CY); ctx.lineTo(380, CY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(CX, 0); ctx.lineTo(CX, 160); ctx.stroke();
    ctx.fillStyle = '#FF006E'; ctx.font = "6px 'Press Start 2P', monospace"; ctx.fillText('⚠ RHP UNSTABLE', CX + 4, 12);
    ctx.fillStyle = '#06FFA5'; ctx.fillText('LHP STABLE', 4, 12);
    poles.forEach(p => {
      const px = CX + p.re * SC; const py = CY - p.im * SC;
      const bad = p.re > 0;
      if (bad) { ctx.strokeStyle = 'rgba(255,0,110,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = bad ? '#FF006E' : '#06FFA5'; ctx.lineWidth = 3;
      ctx.shadowColor = bad ? '#FF006E' : '#06FFA5'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(px - 9, py - 9); ctx.lineTo(px + 9, py + 9); ctx.moveTo(px + 9, py - 9); ctx.lineTo(px - 9, py + 9); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff'; ctx.font = "6px monospace"; ctx.fillText(`P${p.id + 1}`, px + 10, py + 4);
    });
    ctx.fillStyle = '#FFBE0B'; ctx.font = "6px 'Press Start 2P', monospace";
    ctx.fillText('DRAG ✕ INTO LEFT HALF PLANE!', 4, 155);
  }, [poles]);

  const getPos = (e: React.MouseEvent, rect: DOMRect) => ({ px: (e.clientX - rect.left) * (380 / rect.width), py: (e.clientY - rect.top) * (160 / rect.height) });
  const toComplex = (px: number, py: number) => ({ re: Math.max(-4, Math.min(4, (px - CX) / SC)), im: Math.max(-3, Math.min(3, -(py - CY) / SC)) });
  const nearest = (px: number, py: number) => { let b = null; let bd = Infinity; poles.forEach(p => { const cp = { px: CX + p.re * SC, py: CY - p.im * SC }; const d = (cp.px - px) ** 2 + (cp.py - py) ** 2; if (d < bd) { bd = d; b = p.id; } }); return bd < 700 ? b : null; };

  return (
    <MiniGameShell title="MARKET STABILITY MONITOR" concept="Complex Poles" formula="Re(s) < 0 → STABLE  |  Re(s) > 0 → CRASH" color="#FF006E">
      {showTheory && (
        <TheoryCard
          title="THEORY 6: POLES & STABILITY"
          concept="Flash Crash Detection"
          formula="H(s) = N(s)/D(s)  |  Poles in LHP → BIBO Stable"
          explain="Poles are values of s where F(s)→∞. Left-Half Plane (LHP) poles = decaying, stable system. Right-Half Plane (RHP) poles = exponential growth = FLASH CRASH. Monitoring pole location predicts crashes before they happen."
          color="#FF006E"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={160} style={{ width: '100%', display: 'block', cursor: dragging != null ? 'grabbing' : 'grab', imageRendering: 'pixelated' }}
          onMouseDown={e => { const r = e.currentTarget.getBoundingClientRect(); const { px, py } = getPos(e, r); setDragging(nearest(px, py)); }}
          onMouseMove={e => { if (dragging == null) return; const r = e.currentTarget.getBoundingClientRect(); const { px, py } = getPos(e, r); const { re, im } = toComplex(px, py); setPoles(ps => ps.map(p => p.id === dragging ? { ...p, re, im } : p)); }}
          onMouseUp={() => { setDragging(null); if (solved) playSfx(1200); }}
        />
        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: solved ? '#06FFA5' : '#FF006E' }}>
            {solved ? 'ALL STABLE! CRASH AVERTED!' : `⚠ ${poles.filter(p => p.re >= 0).length} UNSTABLE POLES!`}
          </span>
          {solved && <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>STABLE ▶</PixelBtn>}
        </div>
      </>}
    </MiniGameShell>
  );
}

// FOURIER
function FourierGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [guess, setGuess] = useState(1);
  const [revealed, setRevealed] = useState(false);
  const [showTheory, setShowTheory] = useState(true);
  const TRUE_FREQ = 3;
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);
  const solved = revealed && guess === TRUE_FREQ;

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 140);
      ctx.strokeStyle = 'rgba(131,56,236,0.15)'; ctx.lineWidth = 1;
      for (let gx = 0; gx < 380; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 140); ctx.stroke(); }
      ctx.strokeStyle = '#3A86FF'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = 0; x < 380; x++) {
        const tm = (x / 380) * 6 * Math.PI + t * 0.015;
        const y = 42 - Math.sin(tm * TRUE_FREQ) * 20 - Math.sin(tm * 7) * 6 - Math.sin(tm) * 9;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#3A86FF'; ctx.font = "6px 'Press Start 2P', monospace"; ctx.fillText('MARKET PRICE f(t)', 4, 10);
      ctx.fillStyle = '#050510C0'; ctx.fillRect(0, 68, 380, 72);
      const amps: Record<number, number> = { 1: 12, 3: 35, 7: 14 };
      for (let f = 1; f <= 8; f++) {
        const amp = amps[f] || 4;
        const bx = f * 42 - 22;
        ctx.fillStyle = revealed && f === TRUE_FREQ ? '#FF006E' : f === guess ? 'rgba(6,255,165,0.7)' : 'rgba(131,56,236,0.4)';
        ctx.fillRect(bx, 140 - amp - 2, 22, amp);
        ctx.fillStyle = '#8b8baa'; ctx.font = "5px 'Press Start 2P', monospace"; ctx.fillText(`${f}`, bx + 6, 139);
        if (revealed && f === TRUE_FREQ) { ctx.fillStyle = '#FF006E'; ctx.fillText('▲', bx + 6, 140 - amp - 5); }
      }
      ctx.fillStyle = '#8b8baa'; ctx.font = "5px 'Press Start 2P', monospace"; ctx.fillText('|F(ω)| SPECTRUM', 4, 80);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [guess, revealed]);

  return (
    <MiniGameShell title="FOURIER ANALYSIS STATION" concept="Fourier" formula="F(ω) = ∫f(t)e^(−iωt)dt  |  Periodic cycles" color="#3A86FF">
      {showTheory && (
        <TheoryCard
          title="THEORY 7: FOURIER SERIES"
          concept="Periodic Market Arbitrage"
          formula="F(ω) = ∫₋∞^∞ f(t)e^(−iωt)dt"
          explain="Dirichlet conditions define when F. series converges. Markets have 'seasonal' and daily patterns (London open, NY open, Asia close). Fourier decomposes these cycles — find the dominant frequency, ride the arbitrage."
          color="#3A86FF"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={140} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>f=1</span>
          <input type="range" min={1} max={8} value={guess} onChange={e => { setGuess(Number(e.target.value)); setRevealed(false); playSfx(400); }} style={{ flex: 1, accentColor: '#3A86FF' }} />
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8b8baa' }}>f=8</span>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#3A86FF', minWidth: 28 }}>f={guess}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: solved ? '#06FFA5' : revealed && !solved ? '#FF006E' : '#8b8baa' }}>
            {solved ? '✓ f=3 = LONDON-NY CYCLE!' : revealed && !solved ? 'WRONG! FIND TALLEST BAR' : 'PICK DOMINANT FREQUENCY'}
          </span>
          {!revealed
            ? <PixelBtn color="#3A86FF" small onClick={() => { setRevealed(true); playSfx(600); }}>ANALYZE</PixelBtn>
            : solved
              ? <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>EXPLOIT ▶</PixelBtn>
              : <PixelBtn color="#FF006E" small onClick={() => { setRevealed(false); playSfx(300); }}>RETRY</PixelBtn>
          }
        </div>
      </>}
    </MiniGameShell>
  );
}

// CONFORMAL / MÖBIUS
function ConformalGame({ onSuccess, playSfx }: { onSuccess: () => void; playSfx: (f: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [showTheory, setShowTheory] = useState(true);
  const rafRef = useRef<number | null>(null);
  const frameRef = useRef(0);
  const linearScore = Math.max(0, 100 - Math.round((Math.abs(a - 3) + Math.abs(b - 2)) * 20));
  const solved = linearScore > 75;

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    const pts = [{ x: -1.5, y: 1 }, { x: 0.5, y: 2 }, { x: -1, y: -1 }, { x: 2, y: 0.5 }, { x: 1, y: -1.5 }];
    const draw = (t: number) => {
      ctx.fillStyle = '#050510'; ctx.fillRect(0, 0, 380, 140);
      const cx1 = 80; const cy1 = 70; const sc = 20;
      ctx.fillStyle = '#8b8baa'; ctx.font = "5px 'Press Start 2P', monospace"; ctx.fillText('CRYPTO SPACE', 4, 10);
      pts.forEach((p, i) => {
        const wb = Math.sin(t * 0.02 + i) * 3;
        pts.forEach((q, j) => { if (i < j) { ctx.strokeStyle = 'rgba(200,80,200,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx1 + p.x * sc + wb, cy1 - p.y * sc + wb); ctx.lineTo(cx1 + q.x * sc, cy1 - q.y * sc); ctx.stroke(); } });
        ctx.fillStyle = '#E040FB'; ctx.beginPath(); ctx.arc(cx1 + p.x * sc + wb, cy1 - p.y * sc + wb, 4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#FF006E'; ctx.font = 'bold 14px monospace'; ctx.fillText('⟹', 165, 74);
      ctx.fillStyle = '#8b8baa'; ctx.font = "5px monospace"; ctx.fillText('Möbius', 162, 88);
      const cx2 = 280; const cy2 = 70;
      ctx.fillStyle = '#8b8baa'; ctx.font = "5px 'Press Start 2P', monospace"; ctx.fillText('RISK SPACE', 198, 10);
      ctx.strokeStyle = `rgba(6,255,165,${solved ? 0.7 : 0.2})`; ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx2 + i * 15, cy2 - 3 * 15); ctx.lineTo(cx2 + i * 15, cy2 + 3 * 15); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx2 - 3 * 15, cy2 + i * 15); ctx.lineTo(cx2 + 3 * 15, cy2 + i * 15); ctx.stroke(); }
      pts.forEach(p => {
        const wx = (p.x * a + b) / (p.x + 1.01); const wy = (p.y * a - b * 0.5) / (p.y + 1.01);
        ctx.fillStyle = solved ? '#40D040' : '#FF8F00';
        ctx.beginPath(); ctx.arc(cx2 + wx * 15, cy2 - wy * 15, 4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = solved ? '#06FFA5' : '#FF006E'; ctx.font = "6px 'Press Start 2P', monospace";
      ctx.fillText(`LINEARITY: ${linearScore}%${solved ? ' ✓ READY!' : ''}`, 4, 134);
      frameRef.current = t + 1;
      rafRef.current = requestAnimationFrame(() => draw(frameRef.current));
    };
    rafRef.current = requestAnimationFrame(() => draw(0));
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [a, b, solved, linearScore]);

  return (
    <MiniGameShell title="MÖBIUS TRANSFORM ENGINE" concept="Conformal Map" formula="w = (az+b)/(cz+d)  |  Möbius transform" color="#E040FB">
      {showTheory && (
        <TheoryCard
          title="THEORY 8: CONFORMAL MAPPINGS"
          concept="Crypto Correlation Linearization"
          formula="w = (az + b) / (cz + d)"
          explain="Möbius (bilinear) transformations map complex planes conformally — preserving angles. In HFT: BTC/ETH/SOL correlations are non-linear. Conformal mapping transforms the complex correlation surface into a simple linear space for VaR computation."
          color="#E040FB"
          onClose={() => setShowTheory(false)}
        />
      )}
      {!showTheory && <>
        <canvas ref={canvasRef} width={380} height={140} style={{ width: '100%', display: 'block', imageRendering: 'pixelated' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '6px 0' }}>
          <div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#E040FB', marginBottom: 3 }}>SCALE a: {a}</div>
            <input type="range" min={0} max={6} step={0.5} value={a} onChange={e => { setA(Number(e.target.value)); playSfx(400); }} style={{ width: '100%', accentColor: '#E040FB' }} />
          </div>
          <div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#F48FB1', marginBottom: 3 }}>TRANSLATE b: {b}</div>
            <input type="range" min={-3} max={5} step={0.5} value={b} onChange={e => { setB(Number(e.target.value)); playSfx(400); }} style={{ width: '100%', accentColor: '#F48FB1' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: solved ? '#06FFA5' : '#8b8baa' }}>
            {solved ? 'SPACE LINEARIZED!' : 'ALIGN ORANGE DOTS TO GREEN GRID'}
          </span>
          {solved && <PixelBtn color="#06FFA5" small onClick={() => { playSfx(1200); onSuccess(); }}>RESTORE ▶</PixelBtn>}
        </div>
      </>}
    </MiniGameShell>
  );
}

// ============================================================
// QUEST DATA
// ============================================================
interface Quest {
  id: string; city: 'nyc' | 'hk' | 'mum'; title: string;
  npc: string; npcColor: string; portrait: string;
  mechanic: string;
  intro: string[];
  successMsg: string;
  concept: string;
  expReward: number;
  badChoice: string;
}

const QUESTS: Quest[] = [
  {
    id: 'laplace', city: 'nyc', title: 'Goldman Sachs — Signal Desk',
    npc: 'ALEX (Quant Lead)', npcColor: '#FF006E', portrait: '👨‍💻',
    mechanic: 'laplace',
    intro: [
      'ALEX: Welcome to CraftFinance, rookie.\nGlad you made it to the signal desk.',
      'ALEX: We model the market as a dynamic\nsystem — not random noise.',
      'ALEX: The tick feed is a mess right now.\nPure noise. We need the alpha signal.',
      'ALEX: Use the Laplace transform.\nConvert raw ticks to s-domain.\nFind the optimal filter parameter α!',
    ],
    successMsg: 'ALEX: Perfect! Clean signal extracted.\nThe algo is live. PnL up +125k!',
    concept: 'ℒ{f(t)} = F(s)',
    expReward: 125,
    badChoice: 'Alpha too high — lag exceeds threshold. Missed the entry.',
  },
  {
    id: 'dirac', city: 'nyc', title: 'JPMorgan — Risk Desk',
    npc: 'RIYA (Risk Manager)', npcColor: '#3A86FF', portrait: '👩‍💼',
    mechanic: 'dirac',
    intro: [
      'RIYA: A WHALE just dumped.\n50,000 BTC in one block. Right now.',
      'RIYA: That is a Dirac delta impulse —\ninstantaneous, infinite intensity.',
      'RIYA: ℒ{δ(t)} = 1\nEvery single order hit must be captured.',
      'RIYA: Click the spikes as they come!\nTime it perfectly or we are exposed!',
    ],
    successMsg: 'RIYA: All impulses caught!\nPositions hedged. Risk neutralized.',
    concept: 'ℒ{δ(t)} = 1',
    expReward: 150,
    badChoice: 'Missed impulse — position unhedged. Loss booked.',
  },
  {
    id: 'unitstep', city: 'nyc', title: 'NYSE — Circuit Control',
    npc: 'MARCUS (Exchange Ops)', npcColor: '#06FFA5', portrait: '👨‍🔧',
    mechanic: 'unitstep',
    intro: [
      'MARCUS: FED just hiked 75bps.\nMarket is free-falling.',
      'MARCUS: This is a unit step event —\na PERMANENT state change. ℒ{u(t)} = 1/s',
      'MARCUS: Unlike the delta impulse, the\nprice will NOT come back. New regime.',
      'MARCUS: Set the circuit breaker at exactly\n−10% before the cascade kills everyone!',
    ],
    successMsg: 'MARCUS: HALTED! Panic selling stopped.\nRegime change modeled correctly.',
    concept: 'ℒ{u(t)} = 1/s',
    expReward: 175,
    badChoice: 'Wrong threshold. Flash crash cascade triggered.',
  },
  {
    id: 'latency', city: 'hk', title: 'HKEX Tower — Latency Lab',
    npc: 'WEI (Network Engineer)', npcColor: '#FFBE0B', portrait: '👨‍💻',
    mechanic: 'latency',
    intro: [
      'WEI: Bad news from the data centre.\nFiber link degraded. 55ms added latency.',
      'WEI: Rivals are front-running us!\nEvery millisecond costs alpha.',
      'WEI: Frequency Shifting: ℒ{e^(at)f(t)} = F(s−a)\nShifting s-domain compensates for lag.',
      'WEI: Slide the parameter until\nour compensated signal matches true!',
    ],
    successMsg: 'WEI: Back in sync!\nWe saved 55ms of alpha edge.',
    concept: 'F(s-a) shift',
    expReward: 200,
    badChoice: 'Latency uncompensated. Front-run by competitor.',
  },
  {
    id: 'convolution', city: 'hk', title: 'HSBC HQ — Quant Lab',
    npc: 'PRIYA (Quant Researcher)', npcColor: '#8338EC', portrait: '👩‍🔬',
    mechanic: 'convolution',
    intro: [
      'PRIYA: Our large orders are moving\nthe market against us. Bad.',
      'PRIYA: We need to model price impact:\nOrder Flow convolved with Market Depth.',
      'PRIYA: ℒ{f(t)✱g(t)} = F(s)·G(s)\nIn s-domain: just MULTIPLY. O(1)!',
      'PRIYA: Configure the signals and\nmultiply them. Compute impact now!',
    ],
    successMsg: 'PRIYA: Impact modeled!\nOrder sizing adjusted. Alpha preserved.',
    concept: 'f✱g = F·G',
    expReward: 225,
    badChoice: 'Impact unmodeled. Market moved against position.',
  },
  {
    id: 'poles', city: 'hk', title: 'IFC Two — Stability Control',
    npc: 'CHEN (Systems Quant)', npcColor: '#FF006E', portrait: '👨‍🔬',
    mechanic: 'poles',
    intro: [
      'CHEN: CRITICAL ALERT!',
      'CHEN: Market poles are migrating into\nthe Right-Half Plane. Exponential growth!',
      'CHEN: RHP poles = BIBO unstable =\nexponential price divergence = CRASH.',
      'CHEN: DRAG all poles back into the\nLeft-Half Plane. NOW. Every second counts!',
    ],
    successMsg: 'CHEN: All poles in LHP!\nFlash crash averted. Market stable.',
    concept: 'Re(poles) < 0',
    expReward: 275,
    badChoice: 'Poles stayed in RHP. Flash crash triggered.',
  },
  {
    id: 'fourier', city: 'mum', title: 'NSE Mumbai — Cycles Desk',
    npc: 'ARJUN (Algo Trader)', npcColor: '#06FFA5', portrait: '👨‍💼',
    mechanic: 'fourier',
    intro: [
      'ARJUN: Bhai, big opportunity!',
      'ARJUN: London and NY opens create\na repeating price cycle every 8 hours.',
      'ARJUN: F(ω) = ∫f(t)e^(−iωt)dt\nThe Fourier spectrum reveals it!',
      'ARJUN: Find the dominant frequency\nand we ride the arbitrage for pure alpha!',
    ],
    successMsg: 'ARJUN: Frequency found!\nArbitrage position opened. Profit!',
    concept: 'F(ω) transform',
    expReward: 300,
    badChoice: 'Wrong frequency. Entered opposite cycle.',
  },
  {
    id: 'conformal', city: 'mum', title: 'BSE Building — Risk Engine',
    npc: 'DIVYA (Risk Quant)', npcColor: '#E040FB', portrait: '👩‍💻',
    mechanic: 'conformal',
    intro: [
      'DIVYA: BTC/ETH/SOL correlations have\ngone completely non-linear!',
      'DIVYA: Our VaR model is broken.\nCorrelation matrix is singular!',
      'DIVYA: Möbius transform: w = (az+b)/(cz+d)\nLinearizes the complex correlation space.',
      'DIVYA: Tune a and b to linearize the\ncrypto space. Restore the risk model!',
    ],
    successMsg: 'DIVYA: Correlations linear!\nVaR restored. Risk desk relieved.',
    concept: 'Möbius map',
    expReward: 350,
    badChoice: 'Space not linearized. VaR exploded. Emergency halt.',
  },
];

const GAME_COMPONENTS: Record<string, React.FC<{ onSuccess: () => void; playSfx: (f: number) => void }>> = {
  laplace: LaplaceGame, dirac: DiracGame, unitstep: UnitStepGame,
  latency: LatencyGame, convolution: ConvolutionGame, poles: PolesGame,
  fourier: FourierGame, conformal: ConformalGame,
};

// ============================================================
// MAIN CRAFTFINANCE GAME COMPONENT
// ============================================================
type GameScreen = 'title' | 'intro' | 'dialogue' | 'minigame' | 'success' | 'fail' | 'end';

interface CraftFinanceProps {
  onExit: () => void;
}

const CraftFinance: React.FC<CraftFinanceProps> = ({ onExit }) => {
  const [screen, setScreen] = useState<GameScreen>('title');
  const [questIdx, setQuestIdx] = useState(0);
  const [exp, setExp] = useState(0);
  const [callboxes, setCallboxes] = useState<{ id: number; text: string; color: string; style: React.CSSProperties }[]>([]);
  const callboxIdRef = useRef(0);
  const { init, playSfx } = useAudio();

  const MAX_EXP = QUESTS.reduce((s, q) => s + q.expReward, 0);
  const quest = QUESTS[questIdx] || QUESTS[QUESTS.length - 1];
  const cityName: Record<string, string> = { nyc: '🗽 NEW YORK', hk: '🏙 HONG KONG', mum: '🌆 MUMBAI' };

  const addCallbox = (text: string, color = '#06FFA5', xPct = 60, yPct = 20) => {
    const id = ++callboxIdRef.current;
    setCallboxes(prev => [...prev, { id, text, color, style: { left: `${xPct}%`, top: `${yPct}%` } }]);
    setTimeout(() => setCallboxes(prev => prev.filter(c => c.id !== id)), 8000);
  };

  const removeCallbox = (id: number) => setCallboxes(prev => prev.filter(c => c.id !== id));

  const handleStart = () => {
    init();
    playSfx(600);
    setScreen('intro');
    setTimeout(() => addCallbox('Welcome to CraftFinance! Each mission teaches a key math concept used in real HFT systems.', '#FFBE0B', 55, 15), 500);
  };

  const onDialogueDone = () => {
    setScreen('minigame');
    playSfx(700);
    addCallbox(`CASE ${questIdx + 1}: ${quest.title}\nSolve the interactive challenge to earn +${quest.expReward} EXP!`, quest.npcColor, 55, 10);
  };

  const onMiniGameSuccess = () => {
    setExp(e => e + quest.expReward);
    playSfx(1200);
    setScreen('success');
    addCallbox(`+${quest.expReward} TRADER EXP earned!\nConcept mastered: ${quest.concept}`, '#06FFA5', 55, 10);
  };

  const onNextQuest = () => {
    playSfx(600);
    if (questIdx >= QUESTS.length - 1) { setScreen('end'); return; }
    setQuestIdx(q => q + 1);
    setScreen('dialogue');
    addCallbox(`Moving to ${QUESTS[questIdx + 1].city.toUpperCase()}...\n${QUESTS[questIdx + 1].title}`, QUESTS[questIdx + 1].npcColor, 55, 12);
  };

  const GameComp = GAME_COMPONENTS[quest.mechanic];

  // ─── TITLE ────────────────────────────────────────────────
  if (screen === 'title') {
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 60%, #16003b 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Press Start 2P', cursive",
      }}>
        <FloatingBlocks />
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)', pointerEvents: 'none', zIndex: 1 }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 500, padding: 20 }}>
          {/* Title box */}
          <div style={{
            background: 'linear-gradient(180deg, #FF006E 0%, #C1004E 100%)',
            border: '6px solid #000',
            boxShadow: '0 8px 0 #8B0040, 0 0 40px rgba(255,0,110,0.5)',
            padding: '16px 28px', marginBottom: 16, position: 'relative',
          }}>
            <div style={{ position: 'absolute', inset: 4, border: '2px solid rgba(255,255,255,0.2)', pointerEvents: 'none' }} />
            <div style={{ fontSize: '1.2rem', color: '#FFBE0B', textShadow: '2px 2px 0 #800, 0 0 20px #FFBE0B', letterSpacing: 4 }}>CRAFTFINANCE</div>
            <div style={{ fontSize: '0.6rem', color: '#fff', marginTop: 6, letterSpacing: 2 }}>LAPLACE ARCADE EDITION</div>
          </div>

          {/* Subtitle info */}
          <div style={{
            background: 'rgba(0,0,0,0.8)',
            border: '3px solid #8338EC',
            boxShadow: '0 0 20px rgba(131,56,236,0.5)',
            padding: '14px 18px', marginBottom: 14, textAlign: 'left',
          }}>
            <div style={{ color: '#FFBE0B', fontSize: '0.6rem', marginBottom: 10, letterSpacing: 2 }}>A COMPLEX VARIABLES ADVENTURE</div>
            <div style={{ color: '#e0e0f0', fontSize: '0.6rem', lineHeight: 2.2, fontFamily: "'JetBrains Mono', monospace" }}>
              You are a young math quant at CraftFinance.<br />
              3 Cities · 8 Theorems · 8 Market Crises<br />
              <span style={{ color: '#FF006E', fontFamily: "'Press Start 2P', cursive" }}>B.Tech Sem IV · Applied HFT</span>
            </div>
          </div>

          {/* Quest preview grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 16 }}>
            {['LAPLACE FILTER', 'DIRAC DELTA', 'UNIT STEP', 'LATENCY SHIFT', 'CONVOLUTION', 'POLE CONTROL', 'FOURIER CYCLE', 'MÖBIUS MAP'].map((c, i) => (
              <div key={c} style={{
                background: 'rgba(0,0,0,0.6)', border: `2px solid ${COLORS[i % COLORS.length]}44`,
                padding: '5px 8px', display: 'flex', gap: 6, alignItems: 'center',
              }}>
                <div style={{ width: 8, height: 8, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                <span style={{ color: '#8b8baa', fontSize: '0.5rem' }}>{c}</span>
              </div>
            ))}
          </div>

          <div style={{ color: '#555', fontSize: '0.5rem', marginBottom: 14 }}>← → NAVIGATE · INTERACT TO PROGRESS</div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <PixelBtn color="#3A86FF" onClick={handleStart}>▶ START GAME</PixelBtn>
            <PixelBtn color="#555" onClick={onExit} small>← BACK</PixelBtn>
          </div>
        </div>
      </div>
    );
  }

  // ─── END ───────────────────────────────────────────────────
  if (screen === 'end') {
    const pct = Math.round((exp / MAX_EXP) * 100);
    const grade = pct >= 90 ? 'S' : pct >= 70 ? 'A' : pct >= 50 ? 'B' : 'C';
    const gradeColor = grade === 'S' ? '#FFBE0B' : grade === 'A' ? '#06FFA5' : grade === 'B' ? '#3A86FF' : '#8b8baa';
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 60%, #16003b 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Press Start 2P', cursive",
      }}>
        <FloatingBlocks />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 520, padding: 20 }}>
          <div style={{ background: `linear-gradient(180deg, ${gradeColor} 0%, #000 100%)`, border: '6px solid #000', boxShadow: `0 8px 0 #000, 0 0 40px ${gradeColor}88`, padding: '14px 24px', marginBottom: 16 }}>
            <div style={{ fontSize: '1rem', color: '#fff', textShadow: '2px 2px 0 #000' }}>MISSION COMPLETE</div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.85)', border: `3px solid ${gradeColor}`, padding: 16, marginBottom: 14, textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${gradeColor}44`, paddingBottom: 10, marginBottom: 10 }}>
              <span style={{ color: gradeColor, fontSize: '0.6rem' }}>FINAL GRADE</span>
              <span style={{ color: gradeColor, fontSize: '2.5rem', textShadow: `0 0 20px ${gradeColor}` }}>{grade}</span>
            </div>
            {QUESTS.map((q) => (
              <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid rgba(131,56,236,0.2)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
                <span style={{ color: '#8b8baa' }}>{q.npc.split('(')[0].trim()}</span>
                <span style={{ color: '#06FFA5' }}>+{q.expReward} EXP</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, fontSize: '0.7rem' }}>
              <span style={{ color: gradeColor }}>TOTAL EXP</span>
              <span style={{ color: gradeColor, textShadow: `0 0 10px ${gradeColor}` }}>{exp} / {MAX_EXP}</span>
            </div>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.7)', border: '2px solid rgba(131,56,236,0.4)', padding: 14, marginBottom: 16, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#8b8baa', lineHeight: 1.7, fontStyle: 'italic' }}>
            "Engineering math is not just theoretical. The tools from Semester IV enable microsecond precision in trading."
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <PixelBtn color="#FF006E" onClick={() => { setScreen('title'); setQuestIdx(0); setExp(0); }}>↺ PLAY AGAIN</PixelBtn>
            <PixelBtn color="#555" onClick={onExit} small>← HOME</PixelBtn>
          </div>
        </div>
      </div>
    );
  }

  // ─── MAIN GAME ─────────────────────────────────────────────
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 60%, #16003b 100%)',
        display: 'flex', flexDirection: 'column',
        fontFamily: "'Press Start 2P', cursive",
      }}
      onClick={() => init()}
    >
      <FloatingBlocks />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.025) 2px, rgba(0,0,0,0.025) 4px)', pointerEvents: 'none', zIndex: 1 }} />

      {/* Callboxes */}
      {callboxes.map(cb => (
        <CallBox
          key={cb.id}
          text={cb.text}
          color={cb.color}
          onClose={() => removeCallbox(cb.id)}
          style={{ ...cb.style, zIndex: 300 }}
        />
      ))}

      {/* Status bar — now includes back button, no mute toggle */}
      <StatusBar
        questIdx={questIdx}
        exp={exp}
        maxExp={MAX_EXP}
        city={quest.city}
        onExit={onExit}
      />

      {/* World canvas — city skyline */}
      <div style={{
        flex: 1, position: 'relative', overflow: 'hidden',
        borderBottom: '2px solid rgba(131,56,236,0.3)',
        minHeight: 0, zIndex: 2,
      }}>
        <svg
          width="100%" height="100%"
          style={{ position: 'absolute', inset: 0 }}
          viewBox="0 0 600 200"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a0015" />
              <stop offset="100%" stopColor="#1a0b2e" />
            </linearGradient>
          </defs>
          <rect width="600" height="200" fill="url(#skyGrad)" />
          {[12,45,80,130,200,280,350,420,460,520,560].map((x, i) => (
            <circle key={i} cx={x} cy={(i * 17) % 60 + 5} r={0.8} fill="white" opacity={0.6} />
          ))}
          {[
            { x: 0, w: 50, h: 100, col: '#C8B898', dark: '#8A7860' },
            { x: 50, w: 35, h: 130, col: '#B8A888', dark: '#806050' },
            { x: 85, w: 60, h: 80, col: '#C0C0C0', dark: '#808080' },
            { x: 145, w: 45, h: 110, col: '#C8B898', dark: '#8A7860' },
            { x: 200, w: 50, h: 120, col: '#4870A8', dark: '#2A4878' },
            { x: 250, w: 35, h: 145, col: '#5888B8', dark: '#2A4878' },
            { x: 285, w: 55, h: 105, col: '#6898C8', dark: '#305888' },
            { x: 360, w: 45, h: 90, col: '#D8A060', dark: '#A07030' },
            { x: 405, w: 40, h: 110, col: '#D89850', dark: '#986030' },
            { x: 445, w: 50, h: 85, col: '#D8A060', dark: '#A07030' },
            { x: 495, w: 40, h: 100, col: '#C8B898', dark: '#8A7860' },
            { x: 535, w: 65, h: 75, col: '#4870A8', dark: '#2A4878' },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={200 - b.h} width={b.w} height={b.h} fill={b.col} />
              <rect x={b.x + b.w - 4} y={200 - b.h} width={4} height={b.h} fill={b.dark} />
              {Array.from({ length: Math.floor(b.h / 20) }).map((_, r) =>
                Array.from({ length: Math.floor(b.w / 14) }).map((_, c) => (
                  <rect
                    key={`${r}-${c}`}
                    x={b.x + 4 + c * 14}
                    y={200 - b.h + 8 + r * 18}
                    width={6}
                    height={8}
                    fill={Math.sin(i * 7 + r * 3 + c * 11) > 0 ? '#FFE840' : '#1A1A2A'}
                    opacity={0.9}
                  />
                ))
              )}
              {b.h > 100 && <rect x={b.x + Math.floor(b.w / 2)} y={200 - b.h - 12} width={2} height={12} fill="#888" />}
            </g>
          ))}
          <rect x={0} y={185} width={600} height={5} fill="#383838" />
          <rect x={0} y={190} width={600} height={10} fill="#1a1a1a" />
          {[{ x: 70, label: 'NEW YORK' }, { x: 245, label: 'HONG KONG' }, { x: 410, label: 'MUMBAI' }].map((z, i) => (
            <text key={i} x={z.x} y={15} fill="#FFE04088" fontSize={6} fontFamily="'Press Start 2P', monospace">{z.label}</text>
          ))}
          <g transform={`translate(${[90, 265, 440][quest.city === 'nyc' ? 0 : quest.city === 'hk' ? 1 : 2]}, ${200 - [110, 120, 100][quest.city === 'nyc' ? 0 : quest.city === 'hk' ? 1 : 2] - 20})`}>
            <polygon points="-6,-12 6,-12 0,0" fill="#FFBE0B" opacity={0.9} />
            <polygon points="-6,-14 6,-14 0,-2" fill="#FFBE0B" opacity={0.4} style={{ animation: 'float 0.8s ease-in-out infinite' }} />
          </g>
        </svg>

        <div style={{
          position: 'absolute', top: 8, right: 8,
          background: 'rgba(0,0,0,0.8)', border: `2px solid ${quest.npcColor}`,
          padding: '4px 8px', zIndex: 10,
          boxShadow: `0 0 10px ${quest.npcColor}44`,
        }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: quest.npcColor }}>{quest.title}</span>
        </div>

        <div style={{
          position: 'absolute', top: 8, left: 8,
          background: 'rgba(0,0,0,0.8)', border: '2px solid #8338EC',
          padding: '4px 8px', zIndex: 10,
        }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#8338EC' }}>
            {cityName[quest.city]} · CASE {questIdx + 1}/8
          </span>
        </div>
      </div>

      {/* Bottom panel */}
      <div style={{
        flexShrink: 0, minHeight: 180, maxHeight: 260,
        background: 'rgba(0,0,0,0.9)',
        overflow: 'auto', padding: '10px 12px', zIndex: 3,
        position: 'relative',
      }}>
        {screen === 'intro' && (
          <div style={{ background: 'rgba(0,0,0,0.8)', border: '3px solid #8338EC', padding: '14px 16px' }}>
            <div style={{ color: '#8338EC', fontSize: '0.6rem', marginBottom: 8, letterSpacing: 2 }}>CRAFTFINANCE INC. — BRIEFING</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#e0e0f0', lineHeight: 1.8, marginBottom: 10 }}>
              CraftFinance is a global HFT firm operating from NYC, Hong Kong, and Mumbai. Each desk uses a specific mathematical concept from Complex Variables & Transforms to solve real market problems in microseconds. You are a new math quant. Eight crises await.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <PixelBtn color="#8338EC" onClick={() => { setScreen('dialogue'); playSfx(600); }}>BEGIN MISSION ▶</PixelBtn>
              <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#555', alignSelf: 'center' }}>CASE 1: {QUESTS[0].title}</div>
            </div>
          </div>
        )}

        {screen === 'dialogue' && (
          <DialogueBox
            npcName={quest.npc}
            npcColor={quest.npcColor}
            lines={quest.intro}
            onNext={onDialogueDone}
            portrait={quest.portrait}
          />
        )}

        {screen === 'minigame' && GameComp && (
          <div style={{ animation: 'slideUp 0.2s ease-out' }}>
            <GameComp onSuccess={onMiniGameSuccess} playSfx={playSfx} />
          </div>
        )}

        {screen === 'success' && (
          <div style={{ background: 'rgba(0,0,0,0.85)', border: `3px solid ${quest.npcColor}`, boxShadow: `0 0 20px ${quest.npcColor}55`, padding: '14px 16px' }}>
            <div style={{ color: quest.npcColor, fontSize: '0.65rem', marginBottom: 8, letterSpacing: 1 }}>{quest.npc}</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.9rem', color: '#e0e0f0', lineHeight: 1.8, marginBottom: 10, whiteSpace: 'pre-wrap' }}>{quest.successMsg}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ background: '#06FFA5', border: '2px solid #000', padding: '3px 10px', boxShadow: '0 0 10px #06FFA588' }}>
                  <span style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color: '#000' }}>+{quest.expReward} EXP</span>
                </div>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#8b8baa' }}>{quest.concept}</span>
              </div>
              <PixelBtn color="#3A86FF" small onClick={onNextQuest}>
                {questIdx >= QUESTS.length - 1 ? 'RESULTS ▶' : 'NEXT CASE ▶'}
              </PixelBtn>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes blink-cursor { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </div>
  );
};

export default CraftFinance;