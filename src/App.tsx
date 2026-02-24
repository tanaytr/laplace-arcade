// App.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Zap, ArrowLeft, Calculator, Activity, BarChart3, BookOpen, Cpu, AlertTriangle,
  Volume2, VolumeX, X, Share2, HelpCircle, ChevronRight
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { solveLaplace, ALL_FUNCTIONS, getFunctionLabel, LaplacePair } from './engine/LaplaceEngine';
import TetrisBlock from './components/TetrisBlock';
import AnimatedTitle from './components/AnimatedTitle';
import SlideView from './components/SlideView';
import PoleZeroPlot from './components/PoleZeroPlot';
import CraftFinance from './components/CraftFinance';

// ============================================================
// MUSIC ENGINE — taken from network simulator (piano+chord+string)
// ============================================================
const TEMPO = 80;
const BEAT = 60 / TEMPO;
const EIGHTH = BEAT / 2;
const SIXTEENTH = BEAT / 4;

type MusicTheme = 'fur_elise' | 'harry_potter' | 'interstellar' | 'f1_theme' | 'oppenheimer' | 'jupiter_40';

interface MusicNote { notes: string[]; duration: number; }

const MUSIC_SEQUENCES: Record<MusicTheme, MusicNote[]> = {
  fur_elise: [
    { notes: ['E5'], duration: EIGHTH }, { notes: ['D#5'], duration: EIGHTH },
    { notes: ['E5', 'A3', 'E4'], duration: EIGHTH }, { notes: ['D#5'], duration: EIGHTH },
    { notes: ['E5'], duration: EIGHTH }, { notes: ['B4'], duration: EIGHTH },
    { notes: ['D5'], duration: EIGHTH }, { notes: ['C5'], duration: EIGHTH },
    { notes: ['A4', 'C4', 'E4'], duration: BEAT }, { notes: [], duration: EIGHTH },
    { notes: ['C4'], duration: EIGHTH }, { notes: ['E4'], duration: EIGHTH },
    { notes: ['A4'], duration: EIGHTH }, { notes: ['B4', 'E4', 'G#4'], duration: BEAT },
    { notes: [], duration: EIGHTH }, { notes: ['E4'], duration: EIGHTH },
    { notes: ['G#4'], duration: EIGHTH }, { notes: ['B4'], duration: EIGHTH },
    { notes: ['C5', 'A3', 'E4'], duration: BEAT }, { notes: [], duration: EIGHTH },
    { notes: ['E4'], duration: EIGHTH }, { notes: ['E5'], duration: EIGHTH },
    { notes: ['D#5'], duration: EIGHTH }, { notes: ['E5', 'A3', 'E4'], duration: EIGHTH },
    { notes: ['D#5'], duration: EIGHTH }, { notes: ['E5'], duration: EIGHTH },
    { notes: ['B4'], duration: EIGHTH }, { notes: ['D5'], duration: EIGHTH },
    { notes: ['C5'], duration: EIGHTH }, { notes: ['A4', 'C4', 'E4'], duration: BEAT },
    { notes: [], duration: EIGHTH }, { notes: ['C4'], duration: EIGHTH },
    { notes: ['E4'], duration: EIGHTH }, { notes: ['A4'], duration: EIGHTH },
    { notes: ['B4', 'E4', 'G#4'], duration: BEAT }, { notes: [], duration: EIGHTH },
    { notes: ['E4'], duration: EIGHTH }, { notes: ['C5'], duration: EIGHTH },
    { notes: ['B4'], duration: EIGHTH }, { notes: ['A4', 'A3', 'E4'], duration: BEAT * 2 },
    { notes: [], duration: BEAT },
  ],
  harry_potter: [
    { notes: ['B4'], duration: BEAT }, { notes: ['E5', 'G4', 'B4'], duration: BEAT + EIGHTH },
    { notes: ['G5'], duration: EIGHTH }, { notes: ['F#5'], duration: BEAT },
    { notes: ['E5', 'E4', 'G4', 'B4'], duration: BEAT * 2 }, { notes: ['B5'], duration: BEAT },
    { notes: ['A5', 'C5', 'E5'], duration: BEAT * 2 }, { notes: ['F#5'], duration: BEAT * 3 },
    { notes: ['E5', 'G4', 'B4'], duration: BEAT + EIGHTH }, { notes: ['G5'], duration: EIGHTH },
    { notes: ['F#5'], duration: BEAT }, { notes: ['D#5', 'E4', 'G4', 'B4'], duration: BEAT * 2 },
    { notes: ['F5'], duration: BEAT }, { notes: ['C5', 'E4', 'A4'], duration: BEAT * 3 },
    { notes: [], duration: BEAT },
  ],
  interstellar: [
    { notes: ['A2', 'E3', 'A3'], duration: BEAT }, { notes: ['E3', 'A3', 'C4'], duration: BEAT },
    { notes: ['A2', 'E3', 'A3'], duration: BEAT }, { notes: ['E3', 'A3', 'C4'], duration: BEAT },
    { notes: ['F2', 'C3', 'F3'], duration: BEAT }, { notes: ['C3', 'F3', 'A3'], duration: BEAT },
    { notes: ['F2', 'C3', 'F3'], duration: BEAT }, { notes: ['C3', 'F3', 'A3'], duration: BEAT },
    { notes: ['G2', 'D3', 'G3'], duration: BEAT }, { notes: ['D3', 'G3', 'B3'], duration: BEAT },
    { notes: ['G2', 'D3', 'G3'], duration: BEAT }, { notes: ['D3', 'G3', 'B3'], duration: BEAT },
    { notes: ['A2', 'E3', 'A3'], duration: BEAT }, { notes: ['E3', 'A3', 'C4'], duration: BEAT },
    { notes: ['A2', 'E3', 'A3'], duration: BEAT }, { notes: ['E3', 'A3', 'C4'], duration: BEAT },
  ],
  f1_theme: [
    { notes: [], duration: BEAT }, { notes: ['D4', 'D2'], duration: EIGHTH },
    { notes: ['D4'], duration: EIGHTH }, { notes: ['D4'], duration: EIGHTH },
    { notes: [], duration: EIGHTH }, { notes: ['D4', 'D2'], duration: EIGHTH },
    { notes: ['D4'], duration: EIGHTH }, { notes: ['D4'], duration: EIGHTH },
    { notes: [], duration: EIGHTH }, { notes: ['D4', 'D2'], duration: SIXTEENTH },
    { notes: ['D4'], duration: SIXTEENTH }, { notes: ['D4'], duration: SIXTEENTH },
    { notes: ['D4'], duration: SIXTEENTH }, { notes: ['G4', 'G2'], duration: BEAT },
    { notes: ['A#4', 'A#2'], duration: BEAT }, { notes: ['D5', 'D3'], duration: BEAT * 2 },
    { notes: [], duration: BEAT },
  ],
  oppenheimer: [
    { notes: ['A2'], duration: SIXTEENTH }, { notes: ['E3'], duration: SIXTEENTH },
    { notes: ['A3'], duration: SIXTEENTH }, { notes: ['C4'], duration: SIXTEENTH },
    { notes: ['E4'], duration: SIXTEENTH }, { notes: ['A3'], duration: SIXTEENTH },
    { notes: ['C4'], duration: SIXTEENTH }, { notes: ['E4'], duration: SIXTEENTH },
    { notes: ['G2'], duration: SIXTEENTH }, { notes: ['D3'], duration: SIXTEENTH },
    { notes: ['G3'], duration: SIXTEENTH }, { notes: ['B3'], duration: SIXTEENTH },
    { notes: ['D4'], duration: SIXTEENTH }, { notes: ['G3'], duration: SIXTEENTH },
    { notes: ['B3'], duration: SIXTEENTH }, { notes: ['D4'], duration: SIXTEENTH },
    { notes: ['C3'], duration: SIXTEENTH }, { notes: ['G3'], duration: SIXTEENTH },
    { notes: ['C4'], duration: SIXTEENTH }, { notes: ['E4'], duration: SIXTEENTH },
    { notes: ['G4'], duration: SIXTEENTH }, { notes: ['C4'], duration: SIXTEENTH },
    { notes: ['E4'], duration: SIXTEENTH }, { notes: ['G4'], duration: SIXTEENTH },
    { notes: ['F2'], duration: SIXTEENTH }, { notes: ['C3'], duration: SIXTEENTH },
    { notes: ['F3'], duration: SIXTEENTH }, { notes: ['A3'], duration: SIXTEENTH },
    { notes: ['C4'], duration: SIXTEENTH }, { notes: ['F3'], duration: SIXTEENTH },
    { notes: ['A3'], duration: SIXTEENTH }, { notes: ['C4'], duration: SIXTEENTH },
  ],
  jupiter_40: [
    { notes: ['Eb4', 'Bb2', 'Eb3'], duration: BEAT }, { notes: [], duration: EIGHTH },
    { notes: ['Bb3'], duration: EIGHTH }, { notes: ['Eb4', 'C3', 'G3'], duration: BEAT },
    { notes: ['F4'], duration: BEAT }, { notes: ['G4', 'G2', 'D3'], duration: BEAT },
    { notes: ['Ab4'], duration: BEAT }, { notes: ['Bb4', 'Bb2', 'F3'], duration: BEAT },
    { notes: ['G4'], duration: BEAT }, { notes: ['Ab4', 'F2', 'C3'], duration: EIGHTH },
    { notes: ['G4'], duration: EIGHTH }, { notes: ['F4'], duration: EIGHTH },
    { notes: ['Eb4'], duration: EIGHTH }, { notes: ['F4', 'Bb2', 'F3'], duration: BEAT },
    { notes: ['G4'], duration: BEAT }, { notes: ['Ab4', 'Eb3', 'Bb3'], duration: BEAT },
    { notes: ['Eb4'], duration: BEAT }, { notes: ['Bb3', 'Bb2', 'F3'], duration: BEAT * 2 },
    { notes: [], duration: BEAT },
  ],
};

// Full note-to-frequency map from network simulator
const NOTE_TO_FREQ: Record<string, number> = {
  'A2': 110.00, 'A#2': 116.54, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83,
  'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'G#3': 207.65,
  'A3': 220.00, 'A#3': 233.08, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66,
  'D#4': 311.13, 'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
  'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88, 'C5': 523.25,
  'D5': 587.33, 'D#5': 622.25, 'E5': 659.25, 'F5': 698.46, 'F#5': 739.99,
  'G5': 783.99, 'A5': 880.00, 'B5': 987.77, 'Bb2': 116.54, 'Bb3': 233.08,
  'Eb3': 155.56, 'Eb4': 311.13, 'Ab4': 415.30, 'D2': 73.42, 'G2': 98.00,
  'F2': 87.31,
};

function useMusicEngine() {
  const ctxRef = useRef<AudioContext | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);
  const sfxGainRef = useRef<GainNode | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const audioInitializedRef = useRef(false);

  const initAudio = useCallback(() => {
    if (audioInitializedRef.current) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const bgmGain = ctx.createGain();
    const sfxGain = ctx.createGain();
    bgmGain.gain.value = 0;
    sfxGain.gain.value = 1;
    bgmGain.connect(ctx.destination);
    sfxGain.connect(ctx.destination);
    ctxRef.current = ctx;
    bgmGainRef.current = bgmGain;
    sfxGainRef.current = sfxGain;
    audioInitializedRef.current = true;
  }, []);

  // Play notes with the full multi-oscillator engine from network simulator
  const playMusicTheme = useCallback((theme: MusicTheme, muted: boolean) => {
    const ctx = ctxRef.current;
    const bgmGain = bgmGainRef.current;
    if (!ctx || !bgmGain) return;
    if (schedulerTimerRef.current) clearTimeout(schedulerTimerRef.current);

    bgmGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);

    setTimeout(() => {
      if (!ctxRef.current || !bgmGainRef.current) return;
      const c = ctxRef.current;
      const bg = bgmGainRef.current;
      bg.gain.setTargetAtTime(muted ? 0 : 0.4, c.currentTime, 0.5);

      const musicSequence = MUSIC_SEQUENCES[theme];

      const playNotes = (freqs: number[], time: number) => {
        const numNotes = freqs.length;
        if (numNotes === 0) return;
        const maxGain = 0.5;
        const noteGain = maxGain / Math.sqrt(numNotes);
        freqs.forEach(freq => {
          if (freq === 0) return;
          const osc = c.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          const osc2 = c.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(freq * 2, time);

          const osc3 = c.createOscillator();
          osc3.type = 'sawtooth';
          osc3.frequency.setValueAtTime(freq * 3, time);

          const osc2Gain = c.createGain();
          osc2Gain.gain.value = 0.3;
          const osc3Gain = c.createGain();
          osc3Gain.gain.value = 0.1;

          const envelope = c.createGain();
          envelope.connect(bg);
          envelope.gain.setValueAtTime(0, time);
          envelope.gain.linearRampToValueAtTime(noteGain, time + 0.05);
          envelope.gain.setTargetAtTime(noteGain * 0.4, time + 0.05, 0.2);
          envelope.gain.setTargetAtTime(0.0001, time + 0.25, 1.5);

          osc.connect(envelope);
          osc2.connect(osc2Gain);
          osc2Gain.connect(envelope);
          osc3.connect(osc3Gain);
          osc3Gain.connect(envelope);

          const stopTime = time + 3;
          osc.start(time); osc2.start(time); osc3.start(time);
          osc.stop(stopTime); osc2.stop(stopTime); osc3.stop(stopTime);
        });
      };

      let noteIndex = 0;
      let nextNoteTime = c.currentTime;

      const scheduler = () => {
        if (!ctxRef.current) return;
        const now = ctxRef.current.currentTime;
        while (nextNoteTime < now + 0.2) {
          const item = musicSequence[noteIndex];
          const freqs = item.notes.map(n => NOTE_TO_FREQ[n] || 0);
          playNotes(freqs, nextNoteTime);
          nextNoteTime += item.duration;
          noteIndex = (noteIndex + 1) % musicSequence.length;
        }
        schedulerTimerRef.current = window.setTimeout(scheduler, 100);
      };
      scheduler();
    }, 200);
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    const ctx = ctxRef.current;
    const bg = bgmGainRef.current;
    if (!ctx || !bg) return;
    bg.gain.setTargetAtTime(muted ? 0 : 0.4, ctx.currentTime, 0.3);
  }, []);

  const playSfx = useCallback((freq: number, type: OscillatorType = 'square', dur = 0.12, vol = 0.15) => {
    const ctx = ctxRef.current;
    const sfxGain = sfxGainRef.current;
    if (!ctx || !sfxGain) return;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }, []);

  return { initAudio, playMusicTheme, setMuted, playSfx };
}

// ============================================================
// CALLBOX SYSTEM
// ============================================================
interface CallboxItem { id: number; text: string; color: string; }
let cbCounter = 0;

const Callbox: React.FC<{ item: CallboxItem; onClose: (id: number) => void }> = ({ item, onClose }) => (
  <div style={{
    background: 'rgba(0,0,0,0.93)',
    border: `2px solid ${item.color}`,
    boxShadow: `0 0 12px ${item.color}44`,
    padding: '9px 34px 9px 12px',
    maxWidth: 290,
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem',
    color: '#e0e0f0',
    lineHeight: 1.6,
    position: 'relative',
    marginBottom: 8,
    animation: 'cbIn 0.3s ease',
  }}>
    <button onClick={() => onClose(item.id)} style={{
      position: 'absolute', top: 4, right: 6,
      background: 'none', border: 'none', color: item.color,
      cursor: 'pointer', fontSize: '0.7rem', lineHeight: 1,
    }}>✕</button>
    <span style={{ color: item.color, fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>SYS // </span>
    {item.text}
  </div>
);

const CallboxContainer: React.FC<{ items: CallboxItem[]; onClose: (id: number) => void }> = ({ items, onClose }) => (
  <div style={{
    position: 'fixed', bottom: 80, right: 16, zIndex: 200,
    display: 'flex', flexDirection: 'column-reverse', alignItems: 'flex-end', pointerEvents: 'none',
  }}>
    {items.map(item => (
      <div key={item.id} style={{ pointerEvents: 'all' }}>
        <Callbox item={item} onClose={onClose} />
      </div>
    ))}
  </div>
);

// ============================================================
// ICON-ONLY MUTE BUTTON
// ============================================================
const MuteBtn: React.FC<{ muted: boolean; onToggle: () => void; style?: React.CSSProperties }> = ({ muted, onToggle, style }) => (
  <button onClick={onToggle} style={{
    background: 'rgba(0,0,0,0.85)',
    border: `2px solid ${muted ? '#444' : '#06FFA5'}`,
    color: muted ? '#555' : '#06FFA5',
    width: 36,
    height: 36,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    boxShadow: muted ? 'none' : '0 0 8px #06FFA544',
    transition: 'all 0.2s',
    flexShrink: 0,
    ...style,
  }}>
    {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
  </button>
);

// ============================================================
// TETRIS-STYLED PANEL OVERLAY (animated in/out)
// ============================================================
const TetrisOverlay: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  accentColor?: string;
}> = ({ open, onClose, title, children, accentColor = '#8338EC' }) => {
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!mounted) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      background: `rgba(0,0,0,${visible ? 0.92 : 0})`,
      backdropFilter: 'blur(8px)',
      transition: 'background 0.4s ease',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* CRT scanlines */}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)', pointerEvents: 'none', zIndex: 0 }} />
      {/* Tetris border blocks top */}
      <div style={{
        display: 'flex', gap: 4, padding: '8px 16px',
        transform: `translateY(${visible ? 0 : -60}px)`,
        transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        flexShrink: 0, zIndex: 1,
      }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{
            width: 18, height: 18,
            background: [accentColor, '#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i % 5],
            opacity: 0.4 + (i % 3) * 0.2,
            boxShadow: `inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)`,
            flexShrink: 0,
          }} />
        ))}
      </div>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px',
        borderBottom: `3px solid ${accentColor}`,
        background: 'rgba(0,0,0,0.8)',
        transform: `translateY(${visible ? 0 : -40}px)`,
        transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) 0.05s',
        flexShrink: 0, zIndex: 1,
      }}>
        <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.9rem', color: accentColor, textShadow: `0 0 10px ${accentColor}`, letterSpacing: 4 }}>
          {title}
        </div>
        <button onClick={onClose} style={{
          background: 'none', border: `2px solid ${accentColor}`, color: accentColor,
          width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem',
          boxShadow: `0 0 8px ${accentColor}44`,
          transition: 'all 0.15s',
        }}>✕</button>
      </div>

      {/* Content */}
      <div style={{
        flex: 1, overflow: 'auto',
        transform: `translateY(${visible ? 0 : 30}px)`,
        opacity: visible ? 1 : 0,
        transition: 'transform 0.4s ease 0.1s, opacity 0.4s ease 0.1s',
        zIndex: 1,
      }}>
        {children}
      </div>

      {/* Tetris border blocks bottom */}
      <div style={{
        display: 'flex', gap: 4, padding: '8px 16px', justifyContent: 'flex-end',
        transform: `translateY(${visible ? 0 : 60}px)`,
        transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        flexShrink: 0, zIndex: 1,
      }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} style={{
            width: 18, height: 18,
            background: ['#3A86FF', '#06FFA5', '#FFBE0B', '#FF006E', accentColor][i % 5],
            opacity: 0.4 + ((23 - i) % 3) * 0.2,
            boxShadow: `inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)`,
            flexShrink: 0,
          }} />
        ))}
      </div>
    </div>
  );
};

// ============================================================
// SHARE PANEL CONTENT
// ============================================================
const SharePanelContent: React.FC = () => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    minHeight: '100%', padding: '40px 24px', gap: 32,
  }}>
    {/* QR Code */}
    <div style={{
      background: '#0a0a1a',
      border: '4px solid #8338EC',
      boxShadow: '0 0 30px rgba(131,56,236,0.5)',
      padding: 16,
      position: 'relative',
    }}>
      {/* Tetris corner decorations */}
      {[
        { top: -10, left: -10 }, { top: -10, right: -10 },
        { bottom: -10, left: -10 }, { bottom: -10, right: -10 },
      ].map((pos, i) => (
        <div key={i} style={{
          position: 'absolute', width: 20, height: 20,
          background: ['#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i],
          boxShadow: `inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)`,
          ...pos,
        }} />
      ))}
      <img
        src="/qr.jpg"
        alt="QR Code"
        style={{
          width: 220, height: 220,
          display: 'block',
          imageRendering: 'pixelated',
          filter: 'sepia(1) hue-rotate(240deg) saturate(3) brightness(1.1)',
        }}
      />
      {/* Scanline overlay on QR */}
      <div style={{
        position: 'absolute', inset: 16,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(131,56,236,0.06) 3px, rgba(131,56,236,0.06) 4px)',
        pointerEvents: 'none',
      }} />
    </div>

    {/* Divider row of tetris blocks */}
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 16 }).map((_, i) => (
        <div key={i} style={{
          width: 12, height: 12,
          background: ['#8338EC', '#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i % 5],
          boxShadow: `inset -2px -2px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.2)`,
          opacity: 0.8,
        }} />
      ))}
    </div>

    {/* Link */}
    <div style={{
      background: 'rgba(0,0,0,0.8)',
      border: '3px solid #FFBE0B',
      boxShadow: '0 0 20px rgba(255,190,11,0.3)',
      padding: '16px 28px',
      textAlign: 'center',
    }}>
      <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#FFBE0B', letterSpacing: 3, marginBottom: 10 }}>
        SCAN QR OR VISIT
      </div>
      <a
        href="https://laplace-arcade.web.app/"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '1rem',
          color: '#06FFA5',
          textDecoration: 'none',
          letterSpacing: 2,
          textShadow: '0 0 10px #06FFA5',
          wordBreak: 'break-all',
        }}
      >
        https://laplace-arcade.web.app/
      </a>
    </div>

    <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#555', letterSpacing: 2, textAlign: 'center' }}>
      LAPLACE ARCADE — INTERACTIVE HFT TRANSFORMS
    </div>
  </div>
);

// ============================================================
// HOME INFO PANEL — MEET THE MAN & HFT
// ============================================================
const HomePanelContent: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'menu' | 'laplace' | 'hft'>('menu');

  const btnStyle = (color: string): React.CSSProperties => ({
    fontFamily: "'Press Start 2P', cursive",
    background: `linear-gradient(180deg, ${color} 0%, rgba(0,0,0,0.8) 100%)`,
    border: `4px solid ${color}`,
    boxShadow: `0 6px 0 rgba(0,0,0,0.6), 0 0 20px ${color}55`,
    color: '#fff',
    padding: '20px 32px',
    fontSize: '0.7rem',
    cursor: 'pointer',
    letterSpacing: 2,
    width: '100%',
    display: 'flex', alignItems: 'center', gap: 12,
    transition: 'all 0.15s',
  });

  if (activeSection === 'laplace') {
    return (
      <div style={{ padding: '32px 40px', maxWidth: 800, margin: '0 auto' }}>
        <button onClick={() => setActiveSection('menu')} style={{
          fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem',
          background: 'none', border: '2px solid #8338EC', color: '#8338EC',
          padding: '8px 16px', cursor: 'pointer', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>← BACK</button>

        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {/* Image */}
          <div style={{
            border: '4px solid #FF006E',
            boxShadow: '0 0 24px rgba(255,0,110,0.4)',
            background: '#0a0010',
            padding: 8, flexShrink: 0,
            position: 'relative',
          }}>
            {/* Tetris corner blocks */}
            {[{ top: -8, left: -8 }, { top: -8, right: -8 }, { bottom: -8, left: -8 }, { bottom: -8, right: -8 }].map((pos, i) => (
              <div key={i} style={{ position: 'absolute', width: 16, height: 16, background: ['#FF006E', '#FFBE0B', '#8338EC', '#06FFA5'][i], boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.5)', ...pos }} />
            ))}
            <img src="/laplaceimage.jpg" alt="Pierre-Simon Laplace" style={{ width: 200, height: 240, objectFit: 'cover', display: 'block', filter: 'sepia(0.3) contrast(1.1)' }} />
          </div>

          {/* Text */}
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#FF006E', marginBottom: 8, textShadow: '0 0 10px #FF006E' }}>
              PIERRE-SIMON LAPLACE
            </div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#FFBE0B', marginBottom: 16, letterSpacing: 2 }}>
              1749 – 1827 · MARQUIS DE LAPLACE
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#ccc', lineHeight: 1.9 }}>
              Pierre-Simon Laplace was a French mathematician and astronomer whose work fundamentally transformed applied mathematics. Born in Normandy, he rose to become one of the greatest scientists of the 18th century — often called the "French Newton."
              <br /><br />
              His crowning contribution, the <span style={{ color: '#06FFA5' }}>Laplace Transform</span>, converts differential equations in the time domain into algebraic equations in the complex frequency domain (the s-domain), making them vastly easier to solve. The transform is defined as:
            </div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem',
              color: '#06FFA5', textShadow: '0 0 8px #06FFA5',
              background: 'rgba(0,0,0,0.6)', border: '2px solid #06FFA5',
              padding: '12px 16px', marginTop: 12, textAlign: 'center',
            }}>
              ℒ&#123;f(t)&#125; = F(s) = ∫₀^∞ e^(−st) f(t) dt
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem', color: '#8b8baa', lineHeight: 1.8, marginTop: 12 }}>
              Beyond mathematics, Laplace made foundational contributions to celestial mechanics, probability theory, and the nebular hypothesis of solar system formation. His five-volume <em style={{ color: '#FFBE0B' }}>Mécanique Céleste</em> remains a landmark of scientific literature.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'hft') {
    return (
      <div style={{ padding: '32px 40px', maxWidth: 800, margin: '0 auto' }}>
        <button onClick={() => setActiveSection('menu')} style={{
          fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem',
          background: 'none', border: '2px solid #3A86FF', color: '#3A86FF',
          padding: '8px 16px', cursor: 'pointer', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>← BACK</button>

        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{
            border: '4px solid #3A86FF',
            boxShadow: '0 0 24px rgba(58,134,255,0.4)',
            background: '#00010f',
            padding: 8, flexShrink: 0, position: 'relative',
          }}>
            {[{ top: -8, left: -8 }, { top: -8, right: -8 }, { bottom: -8, left: -8 }, { bottom: -8, right: -8 }].map((pos, i) => (
              <div key={i} style={{ position: 'absolute', width: 16, height: 16, background: ['#3A86FF', '#FF006E', '#06FFA5', '#FFBE0B'][i], boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.5)', ...pos }} />
            ))}
            <img src="/hft.jpg" alt="High Frequency Trading" style={{ width: 200, height: 240, objectFit: 'cover', display: 'block', filter: 'hue-rotate(10deg) saturate(1.2) contrast(1.05)' }} />
          </div>

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#3A86FF', marginBottom: 8, textShadow: '0 0 10px #3A86FF' }}>
              HIGH FREQUENCY TRADING
            </div>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#FFBE0B', marginBottom: 16, letterSpacing: 2 }}>
              MARKETS · MICROSECONDS · MATHEMATICS
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#ccc', lineHeight: 1.9 }}>
              High-Frequency Trading (HFT) is the use of ultra-fast algorithms to execute thousands of financial orders per second — often completing a trade in under <span style={{ color: '#06FFA5' }}>10 microseconds</span>. Firms co-locate servers physically beside exchange matching engines to shave off nanoseconds of latency.
              <br /><br />
              At its core, HFT is an engineering and mathematics problem. Signals from order books must be filtered in real-time, market microstructure must be modeled dynamically, and risk must be computed faster than any human can react.
            </div>
            <div style={{
              background: 'rgba(0,0,0,0.6)', border: '2px solid #3A86FF',
              padding: '12px 16px', marginTop: 12,
              fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#3A86FF',
            }}>
              <div style={{ color: '#FFBE0B', fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', marginBottom: 8 }}>WHERE LAPLACE COMES IN:</div>
              The market price process is treated as a dynamic system. The Laplace Transform converts noisy tick data into the s-domain where filtering, convolution, and stability analysis can be computed in O(1) — orders of magnitude faster than time-domain equivalents. Pole-zero analysis instantly reveals whether a price process is stable or approaching a flash crash.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Menu screen
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '100%', padding: '40px 24px', gap: 20,
    }}>
      <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: '#8338EC', letterSpacing: 4, marginBottom: 8 }}>
        CHOOSE A SECTION
      </div>
      <div style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <button style={btnStyle('#FF006E')} onClick={() => setActiveSection('laplace')}>
          <span style={{ fontSize: '1.2rem' }}>👨‍🔬</span> MEET THE MAN <ChevronRight size={14} style={{ marginLeft: 'auto' }} />
        </button>
        <button style={btnStyle('#3A86FF')} onClick={() => setActiveSection('hft')}>
          <span style={{ fontSize: '1.2rem' }}>📈</span> HFT <ChevronRight size={14} style={{ marginLeft: 'auto' }} />
        </button>
      </div>
    </div>
  );
};

// ============================================================
// VIZ ENGINE HELP PANEL
// ============================================================
const VizHelpContent: React.FC = () => {
  const sections = [
    {
      color: '#06FFA5', title: 'FUNCTION SELECTOR', icon: '🎛',
      body: `The dropdown on the left panel lets you choose from ${ALL_FUNCTIONS.length} pre-loaded signal functions — sin(at), cos(at), e^(at), δ(t), u(t), and more. Each one represents a real-world signal type that appears in HFT order book models.`,
    },
    {
      color: '#8338EC', title: 'TRANSFORM BUTTON', icon: '⚡',
      body: 'Press TRANSFORM to compute ℒ{f(t)} = F(s). The engine applies the Laplace integral analytically and returns the s-domain formula, Region of Convergence (ROC), pole locations, and stability status. Takes ~350ms to complete.',
    },
    {
      color: '#FF006E', title: 'SCOPE PANEL', icon: '📡',
      body: 'The SCOPE tab renders the time-domain waveform f(t) as an interactive line chart. Use it to visually confirm the signal shape before analyzing it. The red line is the signal, plotted against time t on the x-axis.',
    },
    {
      color: '#FFBE0B', title: 'POLES PANEL', icon: '🗺',
      body: 'The POLES tab plots the pole-zero map on the complex s-plane. Poles (✕) in the Left Half Plane (LHP, Re(s) < 0) mean a STABLE system — signals decay. Poles in the Right Half Plane (Re(s) > 0) mean UNSTABLE — exponential growth, like a flash crash.',
    },
    {
      color: '#3A86FF', title: 'LOG PANEL', icon: '📋',
      body: 'Every TRANSFORM operation is recorded here with its timestamp, computed F(s), stability verdict, and ROC. Use it to track a sequence of signals and compare their properties.',
    },
    {
      color: '#06FFA5', title: 'THEORY PANEL', icon: '📚',
      body: 'The THEORY tab shows the full Laplace Pair Reference Table — f(t), F(s), and ROC for 10 standard transforms. It also shows a card specific to the current signal explaining the HFT application context.',
    },
    {
      color: '#8338EC', title: 'SLIDES BUTTON', icon: '🖥',
      body: 'The SLIDES button (top right of this screen) opens the full Learning Engine — a 22-slide presentation covering Laplace theory, Dirac delta, unit step, convolution, pole analysis, Fourier series, and conformal mappings. All explained through an HFT lens.',
    },
    {
      color: '#FF006E', title: 'EXPERIENCE / CRAFTFINANCE', icon: '🎮',
      body: 'Return to the home screen and click ENTER to launch CraftFinance — an 8-quest trading game where you play a math quant at a global HFT firm and use each transform concept to solve a real market crisis.',
    },
  ];

  return (
    <div style={{ padding: '32px 40px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#8b8baa', lineHeight: 1.8, marginBottom: 28, padding: '14px 18px', background: 'rgba(131,56,236,0.08)', border: '1px solid rgba(131,56,236,0.3)' }}>
        <span style={{ color: '#8338EC', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>OVERVIEW // </span>
        The Visualization Engine lets you compute Laplace Transforms interactively. Select a signal, transform it, and explore the results across four analysis panels.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {sections.map((s, i) => (
          <div key={i} style={{
            background: 'rgba(0,0,0,0.6)',
            border: `2px solid ${s.color}33`,
            borderLeft: `4px solid ${s.color}`,
            padding: '14px 16px',
          }}>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: s.color, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{s.icon}</span> {s.title}
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#ccc', lineHeight: 1.7 }}>{s.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// TYPES
// ============================================================
const COLORS = ['#FF006E', '#8338EC', '#3A86FF', '#06FFA5', '#FFBE0B'];
type Screen = 'title' | 'arcade';
type Panel = 'oscilloscope' | 'poles' | 'log' | 'theory';

// ============================================================
// MAIN APP
// ============================================================
export default function LaplaceArcade() {
  const [screen, setScreen] = useState<Screen>('title');
  const [showSlides, setShowSlides] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [panel, setPanel] = useState<Panel>('oscilloscope');
  const [inputFunc, setInputFunc] = useState('sin(at)');
  const [result, setResult] = useState<LaplacePair | null>(null);
  const [logs, setLogs] = useState<{ text: string; color: string; time: string }[]>([]);
  const [computing, setComputing] = useState(false);
  const [credits] = useState(99);
  const [colorIndex, setColorIndex] = useState(0);
  const [bgmMuted, setBgmMuted] = useState(true);
  const [musicTheme] = useState<MusicTheme>('oppenheimer');
  const [callboxes, setCallboxes] = useState<CallboxItem[]>([]);
  const [audioStarted, setAudioStarted] = useState(false);

  // Panel open states
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [showHomeInfoPanel, setShowHomeInfoPanel] = useState(false);
  const [showVizHelpPanel, setShowVizHelpPanel] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  const { initAudio, playMusicTheme, setMuted, playSfx } = useMusicEngine();

  const addCallbox = useCallback((text: string, color = '#06FFA5', timeout = 9000) => {
    const id = ++cbCounter;
    setCallboxes(prev => [...prev, { id, text, color }]);
    if (timeout > 0) setTimeout(() => setCallboxes(p => p.filter(c => c.id !== id)), timeout);
  }, []);

  const removeCallbox = useCallback((id: number) => {
    setCallboxes(p => p.filter(c => c.id !== id));
  }, []);

  // Color cycling for arcade header
  useEffect(() => {
    const t = setInterval(() => setColorIndex(c => (c + 1) % COLORS.length), 300);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Callboxes when entering arcade
  useEffect(() => {
    if (screen === 'arcade') {
      setTimeout(() => addCallbox('Select a function from the dropdown, then press TRANSFORM to visualize it.', '#06FFA5'), 600);
      setTimeout(() => addCallbox('Switch panels: SCOPE → graph · POLES → complex plane · LOG → events · THEORY → reference', '#3A86FF'), 3200);
      setTimeout(() => addCallbox('POLES panel: Left Half Plane = Stable. Right Half Plane = Unstable / crash risk!', '#FF006E'), 6500);
    }
  }, [screen]);

  // Init audio on first user interaction and start BGM
  const handleFirstInteraction = useCallback(() => {
    if (audioStarted) return;
    initAudio();
    setAudioStarted(true);
    setTimeout(() => playMusicTheme(musicTheme, bgmMuted), 200);
  }, [audioStarted, initAudio, playMusicTheme, musicTheme, bgmMuted]);

  const handleToggleMute = useCallback(() => {
    const newMuted = !bgmMuted;
    setBgmMuted(newMuted);
    setMuted(newMuted);
    playSfx(500, 'square', 0.08);
  }, [bgmMuted, setMuted, playSfx]);

  const playSound = useCallback((freq: number) => {
    playSfx(freq, 'square', 0.12, 0.15);
  }, [playSfx]);

  const addLog = (msg: string, color = '#06FFA5') => {
    const now = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev.slice(-49), { text: msg, color, time: now }]);
  };

  const handleCompute = () => {
    if (computing) return;
    playSound(880);
    setComputing(true);
    addLog('> INITIATING TRANSFORM...', '#FFBE0B');
    setTimeout(() => {
      const data = solveLaplace(inputFunc);
      setResult(data);
      setComputing(false);
      addLog(`> ℒ{${inputFunc}} = ${data.formula}`, '#06FFA5');
      addLog(`> STABILITY: ${data.stability}`, data.stability === 'STABLE' ? '#06FFA5' : data.stability === 'UNSTABLE' ? '#FF006E' : '#FFBE0B');
      addLog(`> DOMAIN: ${data.domain}`, '#3A86FF');
      addLog(`> POLES: ${data.poles.length === 0 ? 'NONE' : data.poles.map((p: any) => p.label).join(', ')}`, '#8338EC');
      playSound(data.stability === 'UNSTABLE' ? 400 : 1200);
      addCallbox(`Transform complete! F(s) = ${data.formula} | ${data.stability}`, data.stability === 'STABLE' ? '#06FFA5' : data.stability === 'UNSTABLE' ? '#FF006E' : '#FFBE0B');
    }, 350);
  };

  const handleOpenArcade = () => {
    playSound(600);
    const data = solveLaplace(inputFunc);
    setResult(data);
    addLog('> VISUALIZATION ENGINE INITIALIZED', '#8338EC');
    addLog('> DIFFERENTIAL ENGINE ONLINE', '#06FFA5');
    setScreen('arcade');
  };

  // ─── GAME SCREEN ───
  if (showGame) {
    return <CraftFinance onExit={() => { setShowGame(false); playSound(400); }} />;
  }

  // ─── TITLE SCREEN ───
  if (screen === 'title') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4 overflow-hidden relative"
        style={{ background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 50%, #16003b 100%)' }}
        onClick={handleFirstInteraction}
      >
        <div className="arcade-grid" />
        <div className="crt-overlay" />
        <div className="scanline" />
        <div className="telemetry-bar" />

        <div style={{ position: 'absolute', left: '-3%', top: '50%', transform: 'translateY(-50%)', fontSize: '20rem', color: 'rgba(131,56,236,0.04)', fontFamily: "'JetBrains Mono', monospace", pointerEvents: 'none', userSelect: 'none' }}>∫</div>
        <div style={{ position: 'absolute', right: '-3%', top: '50%', transform: 'translateY(-50%)', fontSize: '20rem', color: 'rgba(6,255,165,0.03)', fontFamily: "'JetBrains Mono', monospace", pointerEvents: 'none', userSelect: 'none' }}>∑</div>
        <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: '#8338EC', filter: 'blur(120px)', opacity: 0.07, top: '5%', left: '5%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: '#FFBE0B', filter: 'blur(140px)', opacity: 0.05, bottom: '5%', right: '5%', pointerEvents: 'none' }} />

        {/* TOP-LEFT: Share + Audio + Info buttons */}
        <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 20, display: 'flex', gap: 8 }}>
          {/* Share button */}
          <button
            onClick={(e) => { e.stopPropagation(); handleFirstInteraction(); playSound(600); setShowSharePanel(v => !v); }}
            style={{
              background: showSharePanel ? 'rgba(131,56,236,0.3)' : 'rgba(0,0,0,0.85)',
              border: `2px solid ${showSharePanel ? '#8338EC' : '#555'}`,
              color: showSharePanel ? '#8338EC' : '#888',
              width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: showSharePanel ? '0 0 12px rgba(131,56,236,0.5)' : 'none',
            }}
          >
            <Share2 size={15} />
          </button>

          {/* Audio toggle */}
          <MuteBtn muted={bgmMuted} onToggle={(e?: any) => { if (e) e.stopPropagation(); handleFirstInteraction(); handleToggleMute(); }} />

          {/* Info / question mark */}
          <button
            onClick={(e) => { e.stopPropagation(); handleFirstInteraction(); playSound(600); setShowHomeInfoPanel(v => !v); }}
            style={{
              background: showHomeInfoPanel ? 'rgba(255,190,11,0.2)' : 'rgba(0,0,0,0.85)',
              border: `2px solid ${showHomeInfoPanel ? '#FFBE0B' : '#555'}`,
              color: showHomeInfoPanel ? '#FFBE0B' : '#888',
              width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: showHomeInfoPanel ? '0 0 12px rgba(255,190,11,0.4)' : 'none',
            }}
          >
            <HelpCircle size={15} />
          </button>
        </div>

        <div className="relative z-10 max-w-4xl w-full text-center">
          <AnimatedTitle />

          <div className="mb-6">
            <div className="text-sm mb-3" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>
              CHOOSE YOUR ENGINE
            </div>
            <div className="text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#3A86FF', textShadow: '1px 1px 0 #000', letterSpacing: '1px', lineHeight: 2 }}>
              An Experience Handcrafted by<br />
              Srishti Jain, Priyansh Saxena, Bria Jain, Diksha Rathi &amp; Tanay Trivedi
            </div>
          </div>

          {/* Main buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4 mb-8">
            <button onClick={handleOpenArcade} className="pixel-btn group" style={{ fontFamily: "'Press Start 2P', cursive", background: 'linear-gradient(180deg, #FF006E 0%, #C1004E 100%)', border: '6px solid #000', boxShadow: '0 8px 0 #8B0040, 0 8px 20px rgba(255,0,110,0.5)', padding: '36px 28px', borderRadius: 10 }}>
              <Cpu className="w-14 h-14 mx-auto mb-4 text-white" style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.8))' }} />
              <div className="text-white text-base mb-3">VISUALIZATION ENGINE</div>
              <div className="text-pink-200 text-xs leading-relaxed">LAPLACE TRANSFORMS<br />INTERACTIVE SOLVER</div>
            </button>

            <button onClick={() => { playSound(700); setShowSlides(true); }} className="pixel-btn group" style={{ fontFamily: "'Press Start 2P', cursive", background: 'linear-gradient(180deg, #06FFA5 0%, #05CC84 100%)', border: '6px solid #000', boxShadow: '0 8px 0 #048F5F, 0 8px 20px rgba(6,255,165,0.5)', padding: '36px 28px', borderRadius: 10 }}>
              <BookOpen className="w-14 h-14 mx-auto mb-4 text-white" style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.8))' }} />
              <div className="text-white text-base mb-3">LEARNING ENGINE</div>
              <div className="text-green-900 text-xs leading-relaxed">SLIDE PRESENTATION<br />HFT + SIGNALS THEORY</div>
            </button>
          </div>

          {/* EXPERIENCE / ENTER */}
          <button
            onClick={() => { playSound(880); handleFirstInteraction(); setShowGame(true); }}
            className="inline-block px-8 py-4"
            style={{ fontFamily: "'Press Start 2P', cursive", background: '#000', border: '4px solid #8338EC', boxShadow: '0 0 20px rgba(131,56,236,0.6)', cursor: 'pointer', fontSize: '10px' }}
          >
            <div style={{ color: '#a78bfa', marginBottom: 6, letterSpacing: 4 }}>EXPERIENCE</div>
            <div style={{ color: '#FFBE0B', animation: 'blink-cursor 1s step-end infinite', letterSpacing: 4 }}>ENTER</div>
          </button>
        </div>

        {showSlides && <SlideView onClose={() => setShowSlides(false)} playSound={playSound} bgmMuted={bgmMuted} onToggleMute={handleToggleMute} />}

        {/* Share overlay */}
        <TetrisOverlay open={showSharePanel} onClose={() => setShowSharePanel(false)} title="SHARE" accentColor="#8338EC">
          <SharePanelContent />
        </TetrisOverlay>

        {/* Home info overlay */}
        <TetrisOverlay open={showHomeInfoPanel} onClose={() => setShowHomeInfoPanel(false)} title="EXPLORE" accentColor="#FFBE0B">
          <HomePanelContent />
        </TetrisOverlay>

        <style>{`@keyframes cbIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } } @keyframes blink-cursor { 0%,100% { opacity:1; } 50% { opacity:0; } }`}</style>
      </div>
    );
  }

  // ─── ARCADE / VISUALIZATION ENGINE SCREEN ───
  const stabilityColor = result?.stability === 'STABLE' ? '#06FFA5' : result?.stability === 'UNSTABLE' ? '#FF006E' : '#FFBE0B';

  const PANEL_TABS: { key: Panel; label: string; icon: React.ReactNode; color: string }[] = [
    { key: 'oscilloscope', label: 'SCOPE', icon: <Activity size={14} />, color: '#06FFA5' },
    { key: 'poles', label: 'POLES', icon: <AlertTriangle size={14} />, color: '#FF006E' },
    { key: 'log', label: 'LOG', icon: <BarChart3 size={14} />, color: '#8338EC' },
    { key: 'theory', label: 'THEORY', icon: <BookOpen size={14} />, color: '#FFBE0B' },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 50%, #16003b 100%)' }} onClick={handleFirstInteraction}>
      <div className="arcade-grid" />
      <div className="crt-overlay" />
      <div className="scanline" />

      {showSlides && <SlideView onClose={() => setShowSlides(false)} playSound={playSound} bgmMuted={bgmMuted} onToggleMute={handleToggleMute} />}

      <CallboxContainer items={callboxes} onClose={removeCallbox} />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 relative z-10" style={{ borderBottom: '4px solid #8338EC', background: 'rgba(0,0,0,0.7)', boxShadow: '0 4px 20px rgba(131,56,236,0.5)' }}>

        {/* Left group: EXIT + Audio + HelpQ */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => { setScreen('title'); playSound(400); }}
            className="pixel-btn flex items-center gap-2 px-3 py-2 text-xs"
            style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', background: '#000', border: '3px solid #FFBE0B', boxShadow: '0 0 10px rgba(255,190,11,0.5)', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={12} /> EXIT
          </button>

          {/* Audio toggle — beside EXIT */}
          <MuteBtn muted={bgmMuted} onToggle={handleToggleMute} />

          {/* Help / question mark — beside audio */}
          <button
            onClick={(e) => { e.stopPropagation(); playSound(600); setShowVizHelpPanel(v => !v); }}
            style={{
              background: showVizHelpPanel ? 'rgba(131,56,236,0.3)' : 'rgba(0,0,0,0.85)',
              border: `2px solid ${showVizHelpPanel ? '#8338EC' : '#555'}`,
              color: showVizHelpPanel ? '#8338EC' : '#888',
              width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
              boxShadow: showVizHelpPanel ? '0 0 12px rgba(131,56,236,0.5)' : 'none',
            }}
          >
            <HelpCircle size={15} />
          </button>
        </div>

        <div className="text-center">
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.85rem', color: COLORS[colorIndex], textShadow: `0 0 10px ${COLORS[colorIndex]}` }}>VISUALIZATION ENGINE</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.65rem' }}>LAPLACE ARCADE v1.0</div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => { playSound(700); setShowSlides(true); }} className="pixel-btn px-3 py-2 text-xs flex items-center gap-1" style={{ fontFamily: "'Press Start 2P', cursive", color: '#06FFA5', background: '#000', border: '3px solid #06FFA5', boxShadow: '0 0 10px rgba(6,255,165,0.4)' }}>
            <BookOpen size={12} /> SLIDES
          </button>
          <div className="px-3 py-2 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', background: '#000', border: '3px solid #FFBE0B' }}>CR: {credits}</div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row gap-0 relative z-10 overflow-hidden">

        {/* LEFT PANEL */}
        <div className="lg:w-80 flex-shrink-0 flex flex-col border-r border-purple-900/50 overflow-y-auto" style={{ background: 'rgba(0,0,0,0.4)' }}>
          <div className="p-3 border-b border-purple-900/30">
            <div style={{ background: 'rgba(58,134,255,0.08)', border: '1px solid #3A86FF33', padding: '8px 10px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#8b8baa', lineHeight: 1.6 }}>
              <span style={{ color: '#3A86FF', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>HOW TO USE // </span>
              Select a function → Press TRANSFORM → Explore panels.
            </div>
          </div>

          <div className="p-4 border-b border-purple-900/30">
            <div className="text-xs mb-3 flex items-center gap-2" style={{ fontFamily: "'Press Start 2P', cursive", color: '#3A86FF' }}>
              <Calculator size={12} /> SELECT_FUNCTION
            </div>
            <select value={inputFunc} onChange={e => { setInputFunc(e.target.value); playSound(550); }} className="w-full p-3 text-sm" style={{ background: '#000', border: '3px solid #06FFA5', color: '#fff', fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', boxShadow: '0 0 10px rgba(6,255,165,0.3)', cursor: 'pointer' }}>
              {ALL_FUNCTIONS.map((f: string) => (
                <option key={f} value={f}>{getFunctionLabel(f)}</option>
              ))}
            </select>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#555', fontSize: '0.68rem', marginTop: 5 }}>{ALL_FUNCTIONS.length} functions available</div>
          </div>

          <div className="p-4 border-b border-purple-900/30">
            <button onClick={handleCompute} disabled={computing} className="pixel-btn w-full py-4 text-sm flex items-center justify-center gap-2" style={{ fontFamily: "'Press Start 2P', cursive", background: computing ? 'linear-gradient(180deg, #444 0%, #222 100%)' : 'linear-gradient(180deg, #8338EC 0%, #6420C7 100%)', border: '5px solid #000', boxShadow: computing ? '0 4px 0 #111' : '0 6px 0 #4A1B9E, 0 0 20px rgba(131,56,236,0.6)', color: '#fff' }}>
              <Zap size={16} className={computing ? 'animate-pulse' : ''} />
              {computing ? 'COMPUTING...' : 'TRANSFORM'}
            </button>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#555', fontSize: '0.68rem', marginTop: 5, textAlign: 'center' }}>Computes ℒ&#123;f(t)&#125; → F(s)</div>
          </div>

          {result && (
            <div className="p-4 border-b border-purple-900/30">
              <div className="text-xs mb-2" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B' }}>RESULT</div>
              <div className="p-3 text-center" style={{ background: 'rgba(0,0,0,0.7)', border: '2px solid #06FFA5', fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem', color: '#06FFA5', textShadow: '0 0 8px #06FFA5' }}>
                F(s) = {result.formula}
              </div>
              <div className="mt-2 text-xs text-center" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa' }}>ROC: {result.domain}</div>
              <div className="mt-2 py-2 text-center text-xs" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: stabilityColor, border: `2px solid ${stabilityColor}`, boxShadow: `0 0 10px ${stabilityColor}44`, background: `${stabilityColor}11`, letterSpacing: '2px' }}>
                {result.stability}
              </div>
            </div>
          )}

          <div className="p-4 space-y-2">
            <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#555', fontSize: '0.48rem', marginBottom: 8 }}>VIEW PANELS:</div>
            {PANEL_TABS.map(tab => (
              <button key={tab.key} onClick={() => { setPanel(tab.key); playSound(600); }} className="pixel-btn w-full py-3 flex items-center gap-2 px-3 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color: panel === tab.key ? '#000' : tab.color, background: panel === tab.key ? tab.color : 'rgba(0,0,0,0.5)', border: `3px solid ${tab.color}`, boxShadow: panel === tab.key ? `0 0 15px ${tab.color}88` : `0 0 6px ${tab.color}33`, transition: 'all 0.15s' }}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: Visualization panels */}
        <div className="flex-1 overflow-hidden flex flex-col p-4">

          {panel === 'oscilloscope' && (
            <div className="flex flex-col h-full gap-4">
              <div className="flex-1 relative" style={{ background: '#000', border: '4px solid #06FFA5', boxShadow: '0 0 30px rgba(6,255,165,0.3)', borderRadius: 4, minHeight: 0 }}>
                {['tl','tr','bl','br'].map(pos => <div key={pos} className={`pixel-corner pixel-corner-${pos}`} style={{ background: '#06FFA5' }} />)}
                <div className="absolute top-3 right-4 text-xs" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#06FFA5', opacity: 0.7 }}>OSCILLOSCOPE_ACTIVE <span className="ml-2 blink">▋</span></div>
                <div className="absolute top-3 left-4 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem' }}>f(t) TIME DOMAIN // {inputFunc}</div>
                <div className="absolute inset-0 flex items-center justify-center" style={{ padding: '40px 20px 20px' }}>
                  {result ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={result.plotData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(6,255,165,0.1)" />
                        <XAxis dataKey="t" stroke="#06FFA5" tick={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fill: '#06FFA5' }} label={{ value: 't', position: 'insideBottomRight', fill: '#06FFA5', fontSize: 11 }} />
                        <YAxis stroke="#06FFA5" tick={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fill: '#06FFA5' }} label={{ value: 'f(t)', angle: -90, position: 'insideLeft', fill: '#06FFA5', fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#000', border: '2px solid #06FFA5', fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#06FFA5' }} formatter={(v: number) => [v.toFixed(4), 'f(t)']} />
                        <Line type="monotone" dataKey="ft" stroke="#FF006E" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: '#FF006E', stroke: '#fff' }} style={{ filter: 'drop-shadow(0 0 4px #FF006E)' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center" style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.7rem' }}>
                      <div className="blink">SELECT FUNCTION</div>
                      <div className="mt-4 text-xs" style={{ color: '#555' }}>AND PRESS TRANSFORM</div>
                    </div>
                  )}
                </div>
              </div>
              {result && (
                <div className="py-3 px-5 flex items-center justify-between gap-4 flex-wrap" style={{ background: 'rgba(0,0,0,0.6)', border: '3px solid #8338EC', boxShadow: '0 0 15px rgba(131,56,236,0.3)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.85rem' }}>INPUT: <span style={{ color: '#FFBE0B' }}>{inputFunc}</span></div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.85rem' }}>F(s) = <span style={{ color: '#06FFA5', textShadow: '0 0 6px #06FFA5', fontSize: '1.05rem' }}>{result.formula}</span></div>
                  <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: stabilityColor, textShadow: `0 0 6px ${stabilityColor}` }}>[{result.stability}]</div>
                </div>
              )}
            </div>
          )}

          {panel === 'poles' && (
            <div className="flex flex-col gap-4 h-full">
              <div className="p-1 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FF006E', fontSize: '0.6rem', letterSpacing: '3px' }}>COMPLEX_PLANE // POLE-ZERO ANALYZER</div>
              <div style={{ background: 'rgba(58,134,255,0.07)', border: '1px solid #3A86FF33', padding: '8px 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#8b8baa' }}>
                <span style={{ color: '#3A86FF', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>GUIDE // </span>
                Poles (✕) in Left Half Plane = Stable. Right Half Plane = Unstable / flash crash territory.
              </div>
              <div className="flex flex-col lg:flex-row gap-4 flex-1">
                <div className="flex-1 flex items-center justify-center">
                  {result ? <PoleZeroPlot poles={result.poles} stability={result.stability} /> : <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#555', fontSize: '0.65rem' }}>COMPUTE A TRANSFORM FIRST</div>}
                </div>
                <div className="lg:w-72 space-y-3">
                  {result && (
                    <>
                      <div className="p-4" style={{ background: 'rgba(0,0,0,0.6)', border: `3px solid ${stabilityColor}`, boxShadow: `0 0 15px ${stabilityColor}33` }}>
                        <div style={{ fontFamily: "'Press Start 2P', cursive", color: stabilityColor, fontSize: '0.6rem', marginBottom: 8 }}>STABILITY_STATUS</div>
                        <div style={{ fontFamily: "'Press Start 2P', cursive", color: stabilityColor, fontSize: '1rem', textShadow: `0 0 10px ${stabilityColor}` }}>{result.stability}</div>
                      </div>
                      <div className="p-4" style={{ background: 'rgba(0,0,0,0.6)', border: '3px solid #8338EC' }}>
                        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.6rem', marginBottom: 8 }}>POLES</div>
                        {result.poles.length === 0 ? <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#06FFA5', fontSize: '0.8rem' }}>NONE — ENTIRE PLANE</div> : result.poles.map((p: any, i: number) => <div key={i} style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: p.re > 0 ? '#FF006E' : p.re === 0 ? '#FFBE0B' : '#06FFA5', marginBottom: 4 }}>✕ {p.label}</div>)}
                      </div>
                      <div className="p-4" style={{ background: 'rgba(0,0,0,0.6)', border: '3px solid #3A86FF' }}>
                        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#3A86FF', fontSize: '0.6rem', marginBottom: 8 }}>ROC</div>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#fff', fontSize: '0.8rem' }}>{result.domain}</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {panel === 'log' && (
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 mb-3 pb-3" style={{ borderBottom: '2px solid rgba(131,56,236,0.3)' }}>
                <div style={{ width: 10, height: 10, background: '#8338EC', boxShadow: '0 0 8px #8338EC', animation: 'pulse2 2s infinite' }} />
                <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.7rem' }}>TRANSMISSION_LOG</div>
              </div>
              <div style={{ background: 'rgba(58,134,255,0.07)', border: '1px solid #8338EC33', padding: '8px 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#8b8baa', marginBottom: 8 }}>
                <span style={{ color: '#8338EC', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>LOG // </span>
                Every transform is recorded here with timestamp, result, and stability status.
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1" style={{ background: 'rgba(0,0,0,0.5)', border: '3px solid #8338EC', padding: '12px' }}>
                {logs.length === 0 ? (
                  <div className="text-center py-8" style={{ fontFamily: "'Press Start 2P', cursive", color: '#555', fontSize: '0.6rem' }}>
                    <div className="blink">NO EVENTS RECORDED</div>
                    <div className="mt-3 text-xs" style={{ color: '#3A86FF' }}>PRESS TRANSFORM TO BEGIN</div>
                  </div>
                ) : logs.map((log, i) => (
                  <div key={i} className="py-2 px-3" style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${log.color}44`, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
                    <span style={{ color: '#555' }}>[{log.time}] </span>
                    <span style={{ color: log.color }}>{log.text}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </div>
          )}

          {panel === 'theory' && (
            <div className="h-full overflow-y-auto pr-1 space-y-4">
              <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.65rem', letterSpacing: '3px' }}>HFT THEORY DATABASE</div>
              <div style={{ background: 'rgba(255,190,11,0.07)', border: '1px solid #FFBE0B33', padding: '8px 12px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#8b8baa' }}>
                <span style={{ color: '#FFBE0B', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>THEORY // </span>
                Select a function and press TRANSFORM to load its theory card and reference table.
              </div>
              {result ? (
                <>
                  <div className="p-4" style={{ background: 'rgba(0,0,0,0.6)', border: '3px solid #FFBE0B' }}>
                    <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.6rem', marginBottom: 8 }}>SIGNAL INTEL</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#e0e0f0', fontSize: '0.9rem', lineHeight: 1.7 }}>{result.description}</div>
                  </div>
                  <div className="p-4" style={{ background: 'rgba(0,0,0,0.6)', border: '3px solid #3A86FF' }}>
                    <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#3A86FF', fontSize: '0.6rem', marginBottom: 10 }}>LAPLACE PAIR REFERENCE TABLE</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>
                      <thead>
                        <tr>{['f(t)', 'F(s)', 'ROC'].map(h => <th key={h} style={{ padding: '8px 12px', color: '#3A86FF', borderBottom: '2px solid rgba(58,134,255,0.4)', textAlign: 'left', fontSize: '0.75rem' }}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {[
                          ['1', '1/s', 'Re(s) > 0'], ['t', '1/s²', 'Re(s) > 0'], ['t²', '2/s³', 'Re(s) > 0'],
                          ['e^(at)', '1/(s−a)', 'Re(s) > a'], ['e^(−at)', '1/(s+a)', 'Re(s) > −a'],
                          ['sin(at)', 'a/(s²+a²)', 'Re(s) > 0'], ['cos(at)', 's/(s²+a²)', 'Re(s) > 0'],
                          ['δ(t)', '1', 'All s'], ['u(t)', '1/s', 'Re(s) > 0'], ['te^(at)', '1/(s−a)²', 'Re(s) > a'],
                        ].map(([ft, fs, roc], i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(58,134,255,0.1)' }}>
                            <td style={{ padding: '8px 12px', color: '#FFBE0B' }}>{ft}</td>
                            <td style={{ padding: '8px 12px', color: '#06FFA5' }}>{fs}</td>
                            <td style={{ padding: '8px 12px', color: '#8b8baa', fontSize: '0.75rem' }}>{roc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-4" style={{ background: 'rgba(255,0,110,0.05)', border: '3px solid #FF006E' }}>
                    <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FF006E', fontSize: '0.6rem', marginBottom: 8 }}>HFT APPLICATION</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#e0e0f0', fontSize: '0.88rem', lineHeight: 1.7 }}>
                      Current function <span style={{ color: '#FFBE0B' }}>{inputFunc}</span> maps to <span style={{ color: '#06FFA5', textShadow: '0 0 4px #06FFA5' }}>F(s) = {result.formula}</span>.
                      <br /><br />
                      In an HFT order book model, this frequency-domain representation allows the algorithm to process the signal algebraically — no differential equation solving required at execution time. The s-domain filter runs in O(1) vs O(N²) time-domain convolution.
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full" style={{ fontFamily: "'Press Start 2P', cursive", color: '#555', fontSize: '0.6rem' }}>
                  <div className="text-center"><div className="blink">AWAITING TRANSFORM</div><div className="mt-3 text-xs" style={{ color: '#3A86FF' }}>SELECT FUNCTION AND PRESS TRANSFORM</div></div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Viz Engine help overlay */}
      <TetrisOverlay open={showVizHelpPanel} onClose={() => setShowVizHelpPanel(false)} title="HOW TO USE" accentColor="#8338EC">
        <VizHelpContent />
      </TetrisOverlay>

      <style>{`@keyframes cbIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
  );
}