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
// MUSIC ENGINE — full piano+chord+string multi-oscillator
// ============================================================
const TEMPO = 80;
const BEAT = 60 / TEMPO;
const EIGHTH = BEAT / 2;
const SIXTEENTH = BEAT / 4;

type MusicTheme = 'fur_elise' | 'harry_potter' | 'interstellar' | 'f1_theme' | 'oppenheimer' | 'jupiter_40';

interface MusicNote { notes: string[]; duration: number; }

const THEME_META: Record<MusicTheme, { label: string; emoji: string; desc: string; color: string }> = {
  fur_elise:    { label: 'Für Elise',      emoji: '🎹', desc: 'Beethoven — Delicate & Melancholic',   color: '#FF006E' },
  harry_potter: { label: 'Harry Potter',   emoji: '⚡', desc: 'John Williams — Magical & Epic',       color: '#8338EC' },
  interstellar: { label: 'Interstellar',   emoji: '🌌', desc: 'Hans Zimmer — Cosmic & Cinematic',     color: '#3A86FF' },
  f1_theme:     { label: 'F1 Theme',       emoji: '🏎',  desc: 'Brian Tyler — Pulse & Adrenaline',    color: '#FF006E' },
  oppenheimer:  { label: 'Oppenheimer',    emoji: '☢️',  desc: 'Ludwig Göransson — Tension & Dread',  color: '#FFBE0B' },
  jupiter_40:   { label: 'Jupiter Op.40',  emoji: '🪐', desc: 'Mozart — Grand & Triumphant',          color: '#06FFA5' },
};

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

// ============================================================
// MUSIC ENGINE HOOK
// ============================================================
function useMusicEngine() {
  const ctxRef = useRef<AudioContext | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);
  const sfxGainRef = useRef<GainNode | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const audioInitializedRef = useRef(false);
  const currentThemeRef = useRef<MusicTheme>('oppenheimer');
  const mutedRef = useRef<boolean>(false);

  const initAudio = useCallback((): boolean => {
    if (audioInitializedRef.current) return true;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return false;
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
    return true;
  }, []);

  const startScheduler = useCallback((theme: MusicTheme) => {
    const ctx = ctxRef.current;
    const bgmGain = bgmGainRef.current;
    if (!ctx || !bgmGain) return;

    // Clear any existing scheduler
    if (schedulerTimerRef.current) {
      clearTimeout(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }

    // Fade out, then start new theme
    bgmGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);

    const launchAfterFade = () => {
      if (!ctxRef.current || !bgmGainRef.current) return;
      const c = ctxRef.current;
      const bg = bgmGainRef.current;
      // Only ramp up if not muted
      bg.gain.setTargetAtTime(mutedRef.current ? 0 : 0.4, c.currentTime, 0.5);

      const musicSequence = MUSIC_SEQUENCES[theme];

      const playNotes = (freqs: number[], time: number) => {
        const numNotes = freqs.length;
        if (numNotes === 0) return;
        const noteGain = 0.5 / Math.sqrt(numNotes);
        freqs.forEach(freq => {
          if (freq === 0) return;
          // Three oscillators: sine (fundamental) + triangle (2x) + sawtooth (3x)
          const osc  = c.createOscillator(); osc.type  = 'sine';     osc.frequency.setValueAtTime(freq,     time);
          const osc2 = c.createOscillator(); osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 2, time);
          const osc3 = c.createOscillator(); osc3.type = 'sawtooth'; osc3.frequency.setValueAtTime(freq * 3, time);

          const osc2g = c.createGain(); osc2g.gain.value = 0.3;
          const osc3g = c.createGain(); osc3g.gain.value = 0.1;

          const env = c.createGain(); env.connect(bg);
          env.gain.setValueAtTime(0, time);
          env.gain.linearRampToValueAtTime(noteGain, time + 0.05);
          env.gain.setTargetAtTime(noteGain * 0.4, time + 0.05, 0.2);
          env.gain.setTargetAtTime(0.0001, time + 0.25, 1.5);

          osc.connect(env);
          osc2.connect(osc2g); osc2g.connect(env);
          osc3.connect(osc3g); osc3g.connect(env);

          const stop = time + 3;
          osc.start(time); osc2.start(time); osc3.start(time);
          osc.stop(stop);  osc2.stop(stop);  osc3.stop(stop);
        });
      };

      let noteIdx = 0;
      let nextTime = c.currentTime + 0.05;

      const tick = () => {
        if (!ctxRef.current) return;
        while (nextTime < ctxRef.current.currentTime + 0.25) {
          const item = musicSequence[noteIdx];
          playNotes(item.notes.map(n => NOTE_TO_FREQ[n] || 0), nextTime);
          nextTime += item.duration;
          noteIdx = (noteIdx + 1) % musicSequence.length;
        }
        schedulerTimerRef.current = window.setTimeout(tick, 80);
      };
      tick();
    };

    // Small delay to allow fade-out
    setTimeout(launchAfterFade, 220);
  }, []);

  // Play a theme — can be called any time after initAudio
  const playTheme = useCallback((theme: MusicTheme) => {
    currentThemeRef.current = theme;
    startScheduler(theme);
  }, [startScheduler]);

  const setMuted = useCallback((muted: boolean) => {
    mutedRef.current = muted;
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
    osc.connect(g); g.connect(sfxGain);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }, []);

  return { initAudio, playTheme, setMuted, playSfx, currentThemeRef };
}

// ============================================================
// CALLBOX SYSTEM
// ============================================================
interface CallboxItem { id: number; text: string; color: string; }
let cbCounter = 0;

const Callbox: React.FC<{ item: CallboxItem; onClose: (id: number) => void }> = ({ item, onClose }) => (
  <div style={{
    background: 'rgba(0,0,0,0.93)', border: `2px solid ${item.color}`,
    boxShadow: `0 0 12px ${item.color}44`, padding: '9px 34px 9px 12px', maxWidth: 290,
    fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem', color: '#e0e0f0',
    lineHeight: 1.6, position: 'relative', marginBottom: 8, animation: 'cbIn 0.3s ease',
  }}>
    <button onClick={() => onClose(item.id)} style={{ position: 'absolute', top: 4, right: 6, background: 'none', border: 'none', color: item.color, cursor: 'pointer', fontSize: '0.7rem' }}>✕</button>
    <span style={{ color: item.color, fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>SYS // </span>
    {item.text}
  </div>
);

const CallboxContainer: React.FC<{ items: CallboxItem[]; onClose: (id: number) => void }> = ({ items, onClose }) => (
  <div style={{ position: 'fixed', bottom: 80, right: 16, zIndex: 200, display: 'flex', flexDirection: 'column-reverse', alignItems: 'flex-end', pointerEvents: 'none' }}>
    {items.map(item => <div key={item.id} style={{ pointerEvents: 'all' }}><Callbox item={item} onClose={onClose} /></div>)}
  </div>
);

// ============================================================
// TETRIS-STYLED PANEL OVERLAY
// ============================================================
const TetrisOverlay: React.FC<{
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; accentColor?: string;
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
      background: `rgba(0,0,0,${visible ? 0.94 : 0})`,
      backdropFilter: 'blur(10px)', transition: 'background 0.4s ease',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Top tetris blocks */}
      <div style={{ display: 'flex', gap: 4, padding: '8px 16px', transform: `translateY(${visible ? 0 : -60}px)`, transition: 'transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275)', flexShrink: 0, zIndex: 1 }}>
        {Array.from({ length: 28 }).map((_, i) => (
          <div key={i} style={{ width: 18, height: 18, background: [accentColor, '#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i % 5], opacity: 0.35 + (i % 3) * 0.2, boxShadow: 'inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)', flexShrink: 0 }} />
        ))}
      </div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', borderBottom: `3px solid ${accentColor}`, background: 'rgba(0,0,0,0.85)', transform: `translateY(${visible ? 0 : -40}px)`, transition: 'transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275) 0.05s', flexShrink: 0, zIndex: 1 }}>
        <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.9rem', color: accentColor, textShadow: `0 0 10px ${accentColor}`, letterSpacing: 4 }}>{title}</div>
        <button onClick={onClose} style={{ background: 'none', border: `2px solid ${accentColor}`, color: accentColor, width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: `0 0 8px ${accentColor}44`, transition: 'all 0.15s' }}>✕</button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', transform: `translateY(${visible ? 0 : 30}px)`, opacity: visible ? 1 : 0, transition: 'transform 0.4s ease 0.1s, opacity 0.4s ease 0.1s', zIndex: 1 }}>
        {children}
      </div>

      {/* Bottom tetris blocks */}
      <div style={{ display: 'flex', gap: 4, padding: '8px 16px', justifyContent: 'flex-end', transform: `translateY(${visible ? 0 : 60}px)`, transition: 'transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275)', flexShrink: 0, zIndex: 1 }}>
        {Array.from({ length: 28 }).map((_, i) => (
          <div key={i} style={{ width: 18, height: 18, background: ['#3A86FF', '#06FFA5', '#FFBE0B', '#FF006E', accentColor][i % 5], opacity: 0.35 + ((27 - i) % 3) * 0.2, boxShadow: 'inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)', flexShrink: 0 }} />
        ))}
      </div>
    </div>
  );
};

// ============================================================
// MUSIC ENGINE PANEL CONTENT
// ============================================================
const MusicEnginePanel: React.FC<{
  currentTheme: MusicTheme;
  bgmMuted: boolean;
  onSelectTheme: (t: MusicTheme) => void;
  onToggleMute: () => void;
}> = ({ currentTheme, bgmMuted, onSelectTheme, onToggleMute }) => {
  const [bars, setBars] = useState<number[]>(Array(16).fill(4));

  // Animate visualizer bars when not muted
  useEffect(() => {
    if (bgmMuted) {
      setBars(Array(16).fill(2));
      return;
    }
    const interval = setInterval(() => {
      setBars(prev => prev.map((_, i) => {
        const base = [8, 14, 10, 18, 12, 20, 9, 16, 11, 15, 13, 19, 7, 17, 10, 14][i];
        return Math.max(2, Math.min(32, base + Math.floor(Math.random() * 10 - 5)));
      }));
    }, 120);
    return () => clearInterval(interval);
  }, [bgmMuted]);

  const themes = Object.keys(THEME_META) as MusicTheme[];

  return (
    <div style={{ padding: '32px 40px', maxWidth: 860, margin: '0 auto' }}>

      {/* Visualizer */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 5, height: 48, marginBottom: 32 }}>
        {bars.map((h, i) => (
          <div key={i} style={{
            width: 14, height: h * 1.5,
            background: bgmMuted
              ? 'rgba(100,100,100,0.3)'
              : `linear-gradient(to top, ${THEME_META[currentTheme].color}, ${THEME_META[currentTheme].color}66)`,
            // Identify the target: merging the two shadow intentions into one valid property
boxShadow: bgmMuted 
    ? 'inset -2px -2px 0 rgba(0,0,0,0.4)' 
    : `0 0 6px ${THEME_META[currentTheme].color}88, inset -2px -2px 0 rgba(0,0,0,0.4)`,
transition: 'height 0.12s ease, background 0.3s',
flexShrink: 0,
          }} />
        ))}
      </div>

      {/* Now Playing */}
      <div style={{
        background: 'rgba(0,0,0,0.7)', border: `3px solid ${THEME_META[currentTheme].color}`,
        boxShadow: `0 0 20px ${THEME_META[currentTheme].color}44`,
        padding: '16px 24px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <div style={{ fontSize: '2rem' }}>{THEME_META[currentTheme].emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#555', letterSpacing: 3, marginBottom: 4 }}>
            {bgmMuted ? 'PAUSED' : 'NOW PLAYING'}
          </div>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.75rem', color: THEME_META[currentTheme].color, textShadow: `0 0 8px ${THEME_META[currentTheme].color}` }}>
            {THEME_META[currentTheme].label}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem', color: '#8b8baa', marginTop: 4 }}>
            {THEME_META[currentTheme].desc}
          </div>
        </div>
        {/* Mute toggle */}
        <button onClick={onToggleMute} style={{
          background: bgmMuted ? 'rgba(0,0,0,0.8)' : `rgba(0,0,0,0.8)`,
          border: `2px solid ${bgmMuted ? '#444' : THEME_META[currentTheme].color}`,
          color: bgmMuted ? '#555' : THEME_META[currentTheme].color,
          width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: bgmMuted ? 'none' : `0 0 12px ${THEME_META[currentTheme].color}55`,
          transition: 'all 0.2s', flexShrink: 0,
        }}>
          {bgmMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      {/* Theme grid */}
      <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#555', letterSpacing: 3, marginBottom: 16 }}>
        SELECT TRACK
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {themes.map(theme => {
          const meta = THEME_META[theme];
          const isActive = theme === currentTheme;
          return (
            <button key={theme} onClick={() => onSelectTheme(theme)} style={{
              background: isActive ? `rgba(0,0,0,0.9)` : 'rgba(0,0,0,0.5)',
              border: `3px solid ${isActive ? meta.color : meta.color + '44'}`,
              boxShadow: isActive ? `0 0 18px ${meta.color}55, inset 0 0 20px ${meta.color}11` : 'none',
              padding: '16px 18px', cursor: 'pointer', textAlign: 'left',
              transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
            }}>
              {/* Active indicator — tetris pixel in corner */}
              {isActive && (
                <div style={{ position: 'absolute', top: 0, right: 0, width: 0, height: 0, borderStyle: 'solid', borderWidth: '0 28px 28px 0', borderColor: `transparent ${meta.color} transparent transparent` }} />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: '1.4rem' }}>{meta.emoji}</span>
                <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.6rem', color: isActive ? meta.color : '#ccc', textShadow: isActive ? `0 0 8px ${meta.color}` : 'none' }}>
                  {meta.label}
                </div>
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.75rem', color: '#666', lineHeight: 1.4 }}>
                {meta.desc}
              </div>
              {/* Bottom accent bar */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: isActive ? meta.color : 'transparent', boxShadow: isActive ? `0 0 8px ${meta.color}` : 'none', transition: 'all 0.2s' }} />
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 32, fontFamily: "'Press Start 2P', cursive", fontSize: '0.42rem', color: '#333', letterSpacing: 2, textAlign: 'center', lineHeight: 2 }}>
        ALL MUSIC GENERATED IN REAL-TIME VIA WEB AUDIO API · MULTI-OSCILLATOR SYNTHESIS<br />
        SINE + TRIANGLE + SAWTOOTH · ADSR ENVELOPE · PROCEDURAL CHORD SCHEDULER
      </div>
    </div>
  );
};

// ============================================================
// SHARE PANEL CONTENT
// ============================================================
const SharePanelContent: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', padding: '40px 24px', gap: 32 }}>
    <div style={{ background: '#0a0a1a', border: '4px solid #8338EC', boxShadow: '0 0 30px rgba(131,56,236,0.5)', padding: 16, position: 'relative' }}>
      {[{ top: -10, left: -10 }, { top: -10, right: -10 }, { bottom: -10, left: -10 }, { bottom: -10, right: -10 }].map((pos, i) => (
        <div key={i} style={{ position: 'absolute', width: 20, height: 20, background: ['#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i], boxShadow: 'inset -3px -3px 0 rgba(0,0,0,0.5), inset 3px 3px 0 rgba(255,255,255,0.2)', ...pos }} />
      ))}
      <img src="/qr.jpg" alt="QR Code" style={{ width: 220, height: 220, display: 'block', imageRendering: 'pixelated', filter: 'sepia(1) hue-rotate(240deg) saturate(3) brightness(1.1)' }} />
      <div style={{ position: 'absolute', inset: 16, background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(131,56,236,0.06) 3px, rgba(131,56,236,0.06) 4px)', pointerEvents: 'none' }} />
    </div>
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 16 }).map((_, i) => (
        <div key={i} style={{ width: 12, height: 12, background: ['#8338EC', '#FF006E', '#FFBE0B', '#06FFA5', '#3A86FF'][i % 5], boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.5), inset 2px 2px 0 rgba(255,255,255,0.2)', opacity: 0.8 }} />
      ))}
    </div>
    <div style={{ background: 'rgba(0,0,0,0.8)', border: '3px solid #FFBE0B', boxShadow: '0 0 20px rgba(255,190,11,0.3)', padding: '16px 28px', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', color: '#FFBE0B', letterSpacing: 3, marginBottom: 10 }}>SCAN QR OR VISIT</div>
      <a href="https://laplace-arcade.web.app/" target="_blank" rel="noopener noreferrer" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem', color: '#06FFA5', textDecoration: 'none', letterSpacing: 2, textShadow: '0 0 10px #06FFA5', wordBreak: 'break-all' }}>
        https://laplace-arcade.web.app/
      </a>
    </div>
    <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#555', letterSpacing: 2, textAlign: 'center' }}>LAPLACE ARCADE — INTERACTIVE HFT TRANSFORMS</div>
  </div>
);

// ============================================================
// HOME INFO PANEL
// ============================================================
const HomePanelContent: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'menu' | 'laplace' | 'hft'>('menu');

  const btnStyle = (color: string): React.CSSProperties => ({
    fontFamily: "'Press Start 2P', cursive",
    background: `linear-gradient(180deg, ${color}22 0%, rgba(0,0,0,0.8) 100%)`,
    border: `4px solid ${color}`,
    boxShadow: `0 6px 0 rgba(0,0,0,0.6), 0 0 20px ${color}44`,
    color: '#fff', padding: '20px 32px', fontSize: '0.7rem', cursor: 'pointer',
    letterSpacing: 2, width: '100%', display: 'flex', alignItems: 'center', gap: 12,
    transition: 'all 0.15s',
  });

  const cornerBlocks = (color1: string, color2: string, color3: string, color4: string) =>
    [{ top: -8, left: -8 }, { top: -8, right: -8 }, { bottom: -8, left: -8 }, { bottom: -8, right: -8 }].map((pos, i) => (
      <div key={i} style={{ position: 'absolute', width: 16, height: 16, background: [color1, color2, color3, color4][i], boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.5)', ...pos }} />
    ));

  if (activeSection === 'laplace') return (
    <div style={{ padding: '32px 40px', maxWidth: 800, margin: '0 auto' }}>
      <button onClick={() => setActiveSection('menu')} style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', background: 'none', border: '2px solid #8338EC', color: '#8338EC', padding: '8px 16px', cursor: 'pointer', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>← BACK</button>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ border: '4px solid #FF006E', boxShadow: '0 0 24px rgba(255,0,110,0.4)', background: '#0a0010', padding: 8, flexShrink: 0, position: 'relative' }}>
          {cornerBlocks('#FF006E', '#FFBE0B', '#8338EC', '#06FFA5')}
          <img src="/laplaceimage.jpg" alt="Pierre-Simon Laplace" style={{ width: 200, height: 240, objectFit: 'cover', display: 'block', filter: 'sepia(0.3) contrast(1.1)' }} />
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#FF006E', marginBottom: 8, textShadow: '0 0 10px #FF006E' }}>PIERRE-SIMON LAPLACE</div>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#FFBE0B', marginBottom: 16, letterSpacing: 2 }}>1749 – 1827 · MARQUIS DE LAPLACE</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#ccc', lineHeight: 1.9 }}>
            Pierre-Simon Laplace was a French mathematician and astronomer whose work fundamentally transformed applied mathematics. Born in Normandy, he rose to become one of the greatest scientists of the 18th century — often called the "French Newton."
            <br /><br />
            His crowning contribution, the <span style={{ color: '#06FFA5' }}>Laplace Transform</span>, converts differential equations in the time domain into algebraic equations in the complex frequency domain (the s-domain), making them vastly easier to solve:
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem', color: '#06FFA5', textShadow: '0 0 8px #06FFA5', background: 'rgba(0,0,0,0.6)', border: '2px solid #06FFA5', padding: '12px 16px', marginTop: 12, textAlign: 'center' }}>
            ℒ&#123;f(t)&#125; = F(s) = ∫₀^∞ e^(−st) f(t) dt
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem', color: '#8b8baa', lineHeight: 1.8, marginTop: 12 }}>
            Beyond mathematics, Laplace made foundational contributions to celestial mechanics, probability theory, and the nebular hypothesis of solar system formation.
          </div>
        </div>
      </div>
    </div>
  );

  if (activeSection === 'hft') return (
    <div style={{ padding: '32px 40px', maxWidth: 800, margin: '0 auto' }}>
      <button onClick={() => setActiveSection('menu')} style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem', background: 'none', border: '2px solid #3A86FF', color: '#3A86FF', padding: '8px 16px', cursor: 'pointer', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8 }}>← BACK</button>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ border: '4px solid #3A86FF', boxShadow: '0 0 24px rgba(58,134,255,0.4)', background: '#00010f', padding: 8, flexShrink: 0, position: 'relative' }}>
          {cornerBlocks('#3A86FF', '#FF006E', '#06FFA5', '#FFBE0B')}
          <img src="/hft.jpg" alt="High Frequency Trading" style={{ width: 200, height: 240, objectFit: 'cover', display: 'block', filter: 'hue-rotate(10deg) saturate(1.2) contrast(1.05)' }} />
        </div>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.7rem', color: '#3A86FF', marginBottom: 8, textShadow: '0 0 10px #3A86FF' }}>HIGH FREQUENCY TRADING</div>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', color: '#FFBE0B', marginBottom: 16, letterSpacing: 2 }}>MARKETS · MICROSECONDS · MATHEMATICS</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#ccc', lineHeight: 1.9 }}>
            High-Frequency Trading (HFT) is the use of ultra-fast algorithms to execute thousands of financial orders per second — often completing a trade in under <span style={{ color: '#06FFA5' }}>10 microseconds</span>.
            <br /><br />
            At its core, HFT is an engineering and mathematics problem. Signals from order books must be filtered in real-time, market microstructure must be modeled dynamically, and risk must be computed faster than any human can react.
          </div>
          <div style={{ background: 'rgba(0,0,0,0.6)', border: '2px solid #3A86FF', padding: '12px 16px', marginTop: 12, fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#3A86FF' }}>
            <div style={{ color: '#FFBE0B', fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', marginBottom: 8 }}>WHERE LAPLACE COMES IN:</div>
            The Laplace Transform converts noisy tick data into the s-domain where filtering and stability analysis can be computed in O(1) — orders of magnitude faster than time-domain equivalents. Pole-zero analysis instantly reveals whether a price process is stable or approaching a flash crash.
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', padding: '40px 24px', gap: 20 }}>
      <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: '#8338EC', letterSpacing: 4, marginBottom: 8 }}>CHOOSE A SECTION</div>
      <div style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <button style={btnStyle('#FF006E')} onClick={() => setActiveSection('laplace')}><span style={{ fontSize: '1.2rem' }}>👨‍🔬</span> MEET THE MAN <ChevronRight size={14} style={{ marginLeft: 'auto' }} /></button>
        <button style={btnStyle('#3A86FF')} onClick={() => setActiveSection('hft')}><span style={{ fontSize: '1.2rem' }}>📈</span> HFT <ChevronRight size={14} style={{ marginLeft: 'auto' }} /></button>
      </div>
    </div>
  );
};

// ============================================================
// VIZ ENGINE HELP PANEL
// ============================================================
const VizHelpContent: React.FC = () => {
  const sections = [
    { color: '#06FFA5', title: 'FUNCTION SELECTOR', icon: '🎛', body: `The dropdown on the left lets you choose from ${ALL_FUNCTIONS.length} signal functions — sin(at), cos(at), e^(at), δ(t), u(t) and more. Each represents a signal type used in HFT order book models.` },
    { color: '#8338EC', title: 'TRANSFORM BUTTON', icon: '⚡', body: 'Press TRANSFORM to compute ℒ{f(t)} = F(s). Returns the s-domain formula, Region of Convergence (ROC), pole locations, and stability status.' },
    { color: '#FF006E', title: 'SCOPE PANEL', icon: '📡', body: 'Renders the time-domain waveform f(t) as an interactive chart. The red line is the signal plotted against time t.' },
    { color: '#FFBE0B', title: 'POLES PANEL', icon: '🗺', body: 'Plots the pole-zero map on the complex s-plane. Poles (✕) in LHP = STABLE. Poles in RHP = UNSTABLE — exponential growth, flash crash territory.' },
    { color: '#3A86FF', title: 'LOG PANEL', icon: '📋', body: 'Records every TRANSFORM operation with timestamp, computed F(s), stability verdict, and ROC.' },
    { color: '#06FFA5', title: 'THEORY PANEL', icon: '📚', body: 'Shows the full Laplace Pair Reference Table and a card explaining the HFT application context of the current signal.' },
    { color: '#8338EC', title: 'SLIDES BUTTON', icon: '🖥', body: 'Opens the Learning Engine — a full slide presentation covering Laplace theory, Dirac delta, unit step, convolution, pole analysis, Fourier and conformal mappings.' },
    { color: '#FF006E', title: 'EXPERIENCE / CRAFTFINANCE', icon: '🎮', body: 'Return home and click ENTER to launch CraftFinance — an 8-quest trading game where you apply each transform concept to solve a real market crisis.' },
  ];
  return (
    <div style={{ padding: '32px 40px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#8b8baa', lineHeight: 1.8, marginBottom: 28, padding: '14px 18px', background: 'rgba(131,56,236,0.08)', border: '1px solid rgba(131,56,236,0.3)' }}>
        <span style={{ color: '#8338EC', fontFamily: "'Press Start 2P', cursive", fontSize: '0.48rem' }}>OVERVIEW // </span>
        The Visualization Engine lets you compute Laplace Transforms interactively. Select a signal, transform it, and explore results across four analysis panels.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {sections.map((s, i) => (
          <div key={i} style={{ background: 'rgba(0,0,0,0.6)', border: `2px solid ${s.color}33`, borderLeft: `4px solid ${s.color}`, padding: '14px 16px' }}>
            <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: s.color, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><span>{s.icon}</span>{s.title}</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', color: '#ccc', lineHeight: 1.7 }}>{s.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================
// GLOBAL FLOATING CONTROLS
// All pages render these — music note button + mute button
// ============================================================
const GlobalFloatingControls: React.FC<{
  bgmMuted: boolean;
  onToggleMute: () => void;
  onOpenMusicPanel: () => void;
  musicPanelOpen: boolean;
  currentTheme: MusicTheme;
}> = ({ bgmMuted, onToggleMute, onOpenMusicPanel, musicPanelOpen, currentTheme }) => {
  const accent = THEME_META[currentTheme].color;
  return (
    <div style={{
      position: 'fixed', bottom: 20, right: 20, zIndex: 400,
      display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center',
    }}>
      {/* Music note button — opens music engine */}
      <button
        onClick={onOpenMusicPanel}
        title="Music Engine"
        style={{
          width: 44, height: 44,
          background: musicPanelOpen ? `rgba(0,0,0,0.95)` : 'rgba(0,0,0,0.85)',
          border: `2px solid ${musicPanelOpen ? accent : accent + '88'}`,
          color: musicPanelOpen ? accent : accent + 'bb',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
          boxShadow: musicPanelOpen ? `0 0 16px ${accent}66` : `0 0 6px ${accent}33`,
          transition: 'all 0.2s',
          fontSize: '1.2rem',
        }}
      >
        {/* Musical note unicode ♪ */}
        ♪
      </button>

      {/* Mute / unmute */}
      <button
        onClick={onToggleMute}
        title={bgmMuted ? 'Unmute BGM' : 'Mute BGM'}
        style={{
          width: 44, height: 44,
          background: 'rgba(0,0,0,0.85)',
          border: `2px solid ${bgmMuted ? '#444' : '#06FFA5'}`,
          color: bgmMuted ? '#555' : '#06FFA5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
          boxShadow: bgmMuted ? 'none' : '0 0 8px #06FFA544',
          transition: 'all 0.2s',
        }}
      >
        {bgmMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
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
  const [callboxes, setCallboxes] = useState<CallboxItem[]>([]);

  // Audio state
  const [bgmMuted, setBgmMuted] = useState(false); // DEFAULT UNMUTED — plays on first interaction
  const [currentTheme, setCurrentTheme] = useState<MusicTheme>('oppenheimer');
  const [audioStarted, setAudioStarted] = useState(false);

  // Overlay panels
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [showHomeInfoPanel, setShowHomeInfoPanel] = useState(false);
  const [showVizHelpPanel, setShowVizHelpPanel] = useState(false);
  const [showMusicPanel, setShowMusicPanel] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const { initAudio, playTheme, setMuted, playSfx, currentThemeRef } = useMusicEngine();

  // ── AUDIO BOOTSTRAP ──────────────────────────────────────
  // Called once on first user interaction. Initializes context then starts BGM.
  const bootstrapAudio = useCallback(() => {
    if (audioStarted) return;
    const ok = initAudio();
    if (!ok) return;
    setAudioStarted(true);
    // Short delay to ensure AudioContext is fully ready
    setTimeout(() => {
      playTheme(currentTheme);
    }, 300);
  }, [audioStarted, initAudio, playTheme, currentTheme]);

  // Sync muted state into engine whenever it changes
  useEffect(() => {
    setMuted(bgmMuted);
  }, [bgmMuted, setMuted]);

  const handleToggleMute = useCallback(() => {
    setBgmMuted(m => !m);
    playSfx(500, 'square', 0.08);
  }, [playSfx]);

  const handleSelectTheme = useCallback((theme: MusicTheme) => {
    setCurrentTheme(theme);
    playSfx(700, 'square', 0.08);
    playTheme(theme);
  }, [playTheme, playSfx]);

  // ── HELPERS ──────────────────────────────────────────────
  const addCallbox = useCallback((text: string, color = '#06FFA5', timeout = 9000) => {
    const id = ++cbCounter;
    setCallboxes(prev => [...prev, { id, text, color }]);
    if (timeout > 0) setTimeout(() => setCallboxes(p => p.filter(c => c.id !== id)), timeout);
  }, []);
  const removeCallbox = useCallback((id: number) => setCallboxes(p => p.filter(c => c.id !== id)), []);
  const playSound = useCallback((freq: number) => playSfx(freq, 'square', 0.12, 0.15), [playSfx]);

  useEffect(() => {
    const t = setInterval(() => setColorIndex(c => (c + 1) % COLORS.length), 300);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { logsEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);

  useEffect(() => {
    if (screen === 'arcade') {
      setTimeout(() => addCallbox('Select a function from the dropdown, then press TRANSFORM to visualize it.', '#06FFA5'), 600);
      setTimeout(() => addCallbox('Switch panels: SCOPE → graph · POLES → complex plane · LOG → events · THEORY → reference', '#3A86FF'), 3200);
      setTimeout(() => addCallbox('POLES panel: Left Half Plane = Stable. Right Half Plane = Unstable / crash risk!', '#FF006E'), 6500);
    }
  }, [screen]);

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

  // ── GLOBAL OVERLAYS (rendered on all pages) ───────────────
  const GlobalOverlays = (
    <>
      <GlobalFloatingControls
        bgmMuted={bgmMuted}
        onToggleMute={handleToggleMute}
        onOpenMusicPanel={() => { bootstrapAudio(); playSound(600); setShowMusicPanel(v => !v); }}
        musicPanelOpen={showMusicPanel}
        currentTheme={currentTheme}
      />

      <TetrisOverlay open={showMusicPanel} onClose={() => setShowMusicPanel(false)} title="♪ MUSIC ENGINE" accentColor={THEME_META[currentTheme].color}>
        <MusicEnginePanel
          currentTheme={currentTheme}
          bgmMuted={bgmMuted}
          onSelectTheme={handleSelectTheme}
          onToggleMute={handleToggleMute}
        />
      </TetrisOverlay>
    </>
  );

  // ── GAME SCREEN ──────────────────────────────────────────
  if (showGame) {
    return (
      <div onClick={bootstrapAudio}>
        <CraftFinance onExit={() => { setShowGame(false); playSound(400); }} />
        {GlobalOverlays}
        <style>{`@keyframes cbIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }`}</style>
      </div>
    );
  }

  // ── TITLE SCREEN ──────────────────────────────────────────
  if (screen === 'title') {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4 overflow-hidden relative"
        style={{ background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 50%, #16003b 100%)' }}
        onClick={bootstrapAudio}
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
          <button onClick={(e) => { e.stopPropagation(); bootstrapAudio(); playSound(600); setShowSharePanel(v => !v); }} style={{ background: showSharePanel ? 'rgba(131,56,236,0.3)' : 'rgba(0,0,0,0.85)', border: `2px solid ${showSharePanel ? '#8338EC' : '#555'}`, color: showSharePanel ? '#8338EC' : '#888', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: showSharePanel ? '0 0 12px rgba(131,56,236,0.5)' : 'none' }}>
            <Share2 size={15} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleToggleMute(); }} style={{ background: 'rgba(0,0,0,0.85)', border: `2px solid ${bgmMuted ? '#444' : '#06FFA5'}`, color: bgmMuted ? '#555' : '#06FFA5', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: bgmMuted ? 'none' : '0 0 8px #06FFA544' }}>
            {bgmMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); bootstrapAudio(); playSound(600); setShowHomeInfoPanel(v => !v); }} style={{ background: showHomeInfoPanel ? 'rgba(255,190,11,0.2)' : 'rgba(0,0,0,0.85)', border: `2px solid ${showHomeInfoPanel ? '#FFBE0B' : '#555'}`, color: showHomeInfoPanel ? '#FFBE0B' : '#888', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
            <HelpCircle size={15} />
          </button>
        </div>

        <div className="relative z-10 max-w-4xl w-full text-center">
          <AnimatedTitle />
          <div className="mb-6">
            <div className="text-sm mb-3" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>CHOOSE YOUR ENGINE</div>
            <div className="text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#3A86FF', textShadow: '1px 1px 0 #000', letterSpacing: '1px', lineHeight: 2 }}>
              An Experience Handcrafted by<br />Srishti Jain, Priyansh Saxena, Bria Jain, Diksha Rathi &amp; Tanay Trivedi
            </div>
          </div>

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

          <button onClick={() => { playSound(880); bootstrapAudio(); setShowGame(true); }} className="inline-block px-8 py-4" style={{ fontFamily: "'Press Start 2P', cursive", background: '#000', border: '4px solid #8338EC', boxShadow: '0 0 20px rgba(131,56,236,0.6)', cursor: 'pointer', fontSize: '10px' }}>
            <div style={{ color: '#a78bfa', marginBottom: 6, letterSpacing: 4 }}>EXPERIENCE</div>
            <div style={{ color: '#FFBE0B', animation: 'blink-cursor 1s step-end infinite', letterSpacing: 4 }}>ENTER</div>
          </button>
        </div>

        {showSlides && <SlideView onClose={() => setShowSlides(false)} playSound={playSound} bgmMuted={bgmMuted} onToggleMute={handleToggleMute} />}

        <TetrisOverlay open={showSharePanel} onClose={() => setShowSharePanel(false)} title="SHARE" accentColor="#8338EC">
          <SharePanelContent />
        </TetrisOverlay>
        <TetrisOverlay open={showHomeInfoPanel} onClose={() => setShowHomeInfoPanel(false)} title="EXPLORE" accentColor="#FFBE0B">
          <HomePanelContent />
        </TetrisOverlay>

        {GlobalOverlays}
        <style>{`@keyframes cbIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}} @keyframes blink-cursor{0%,100%{opacity:1}50%{opacity:0}}`}</style>
      </div>
    );
  }

  // ── ARCADE / VISUALIZATION ENGINE SCREEN ─────────────────
  const stabilityColor = result?.stability === 'STABLE' ? '#06FFA5' : result?.stability === 'UNSTABLE' ? '#FF006E' : '#FFBE0B';

  const PANEL_TABS: { key: Panel; label: string; icon: React.ReactNode; color: string }[] = [
    { key: 'oscilloscope', label: 'SCOPE',  icon: <Activity size={14} />,     color: '#06FFA5' },
    { key: 'poles',        label: 'POLES',  icon: <AlertTriangle size={14} />, color: '#FF006E' },
    { key: 'log',          label: 'LOG',    icon: <BarChart3 size={14} />,     color: '#8338EC' },
    { key: 'theory',       label: 'THEORY', icon: <BookOpen size={14} />,      color: '#FFBE0B' },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 50%, #16003b 100%)' }} onClick={bootstrapAudio}>
      <div className="arcade-grid" /><div className="crt-overlay" /><div className="scanline" />

      {showSlides && <SlideView onClose={() => setShowSlides(false)} playSound={playSound} bgmMuted={bgmMuted} onToggleMute={handleToggleMute} />}
      <CallboxContainer items={callboxes} onClose={removeCallbox} />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 relative z-10" style={{ borderBottom: '4px solid #8338EC', background: 'rgba(0,0,0,0.7)', boxShadow: '0 4px 20px rgba(131,56,236,0.5)' }}>
        {/* Left: EXIT + Audio + Help */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => { setScreen('title'); playSound(400); }} className="pixel-btn flex items-center gap-2 px-3 py-2 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', background: '#000', border: '3px solid #FFBE0B', boxShadow: '0 0 10px rgba(255,190,11,0.5)' }}>
            <ArrowLeft size={12} /> EXIT
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleToggleMute(); }} style={{ background: 'rgba(0,0,0,0.85)', border: `2px solid ${bgmMuted ? '#444' : '#06FFA5'}`, color: bgmMuted ? '#555' : '#06FFA5', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: bgmMuted ? 'none' : '0 0 8px #06FFA544' }}>
            {bgmMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); playSound(600); setShowVizHelpPanel(v => !v); }} style={{ background: showVizHelpPanel ? 'rgba(131,56,236,0.3)' : 'rgba(0,0,0,0.85)', border: `2px solid ${showVizHelpPanel ? '#8338EC' : '#555'}`, color: showVizHelpPanel ? '#8338EC' : '#888', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }}>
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
              {ALL_FUNCTIONS.map((f: string) => <option key={f} value={f}>{getFunctionLabel(f)}</option>)}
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
              <div className="p-3 text-center" style={{ background: 'rgba(0,0,0,0.7)', border: '2px solid #06FFA5', fontFamily: "'JetBrains Mono', monospace", fontSize: '1rem', color: '#06FFA5', textShadow: '0 0 8px #06FFA5' }}>F(s) = {result.formula}</div>
              <div className="mt-2 text-xs text-center" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa' }}>ROC: {result.domain}</div>
              <div className="mt-2 py-2 text-center text-xs" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: stabilityColor, border: `2px solid ${stabilityColor}`, boxShadow: `0 0 10px ${stabilityColor}44`, background: `${stabilityColor}11`, letterSpacing: '2px' }}>{result.stability}</div>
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
                <div style={{ width: 10, height: 10, background: '#8338EC', boxShadow: '0 0 8px #8338EC' }} />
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
                    <span style={{ color: '#555' }}>[{log.time}] </span><span style={{ color: log.color }}>{log.text}</span>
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
                          ['1','1/s','Re(s) > 0'], ['t','1/s²','Re(s) > 0'], ['t²','2/s³','Re(s) > 0'],
                          ['e^(at)','1/(s−a)','Re(s) > a'], ['e^(−at)','1/(s+a)','Re(s) > −a'],
                          ['sin(at)','a/(s²+a²)','Re(s) > 0'], ['cos(at)','s/(s²+a²)','Re(s) > 0'],
                          ['δ(t)','1','All s'], ['u(t)','1/s','Re(s) > 0'], ['te^(at)','1/(s−a)²','Re(s) > a'],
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

      {GlobalOverlays}
      <style>{`@keyframes cbIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}`}</style>
    </div>
  );
}