// SlideView.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Power, Volume2, VolumeX } from 'lucide-react';
import TetrisBlock from './TetrisBlock';

interface SlideViewProps {
  onClose: () => void;
  playSound: (freq: number) => void;
  bgmMuted?: boolean;
  onToggleMute?: () => void;
}

const COLORS = ['#FF006E', '#8338EC', '#3A86FF', '#06FFA5', '#FFBE0B'];

const MathBlock: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = '#06FFA5' }) => (
  <div className="my-3 py-4 px-4 text-center" style={{ background: 'rgba(0,0,0,0.75)', border: `2px solid ${color}`, boxShadow: `0 0 14px ${color}44, inset 0 0 10px ${color}0d`, color, fontFamily: "'JetBrains Mono', monospace", fontSize: '1.05rem', borderRadius: 2, letterSpacing: '0.5px' }}>
    {children}
  </div>
);

const Panel: React.FC<{ title: string; color?: string; children: React.ReactNode; className?: string }> = ({ title, color = '#3A86FF', children, className = '' }) => (
  <div className={`p-4 relative ${className}`} style={{ background: 'rgba(0,0,0,0.55)', border: `2px solid ${color}`, boxShadow: `0 0 14px ${color}28`, backdropFilter: 'blur(6px)' }}>
    <div className="text-xs mb-2 uppercase tracking-wider" style={{ fontFamily: "'Press Start 2P', cursive", color, fontSize: '0.55rem' }}>{title}</div>
    <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#e0e0f0', fontSize: '0.92rem', lineHeight: 1.75 }}>{children}</div>
  </div>
);

const SlideTitle: React.FC<{ children: React.ReactNode; color?: string; size?: string }> = ({ children, color = '#06FFA5', size = '2rem' }) => (
  <div className="text-center mb-2" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: size, color, textShadow: `4px 4px 0 #000, 0 0 20px ${color}88`, lineHeight: 1.3 }}>{children}</div>
);

const GlowText: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = '#06FFA5' }) => (
  <span style={{ color, textShadow: `0 0 8px ${color}` }}>{children}</span>
);

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="data-tag">{children}</span>
);

// ============================================================
// SLIDE INDEX
// ============================================================
const INDEX_DATA = [
  { num: '00', title: 'INDEX', color: '#8338EC' },
  { num: '01', title: 'The Frequency Revolution', color: '#FF006E' },
  { num: '02', title: 'Course Objectives', color: '#06FFA5' },
  { num: '03', title: 'Presentation Roadmap', color: '#FFBE0B' },
  { num: '04', title: 'Strategic Pivot', color: '#3A86FF' },
  { num: '05', title: 'SECTION 01: Calculus of Signals', color: '#8338EC' },
  { num: '06', title: 'THEORY 1: The Laplace Transform', color: '#06FFA5' },
  { num: '07', title: 'APP 1: Market Velocity Filter', color: '#FF006E' },
  { num: '08', title: 'THEORY 2: Dirac Delta δ(t)', color: '#FFBE0B' },
  { num: '09', title: 'APP 2: Iceberg Order Detection', color: '#3A86FF' },
  { num: '10', title: 'THEORY 3: Unit Step Function u(t)', color: '#06FFA5' },
  { num: '11', title: 'APP 3: Circuit Breakers & Regime Shifts', color: '#8338EC' },
  { num: '12', title: 'THEORY 4: Frequency Shifting', color: '#FF006E' },
  { num: '13', title: 'APP 4: Network Latency Modeling', color: '#FFBE0B' },
  { num: '14', title: 'THEORY 5: Convolution Theorem', color: '#3A86FF' },
  { num: '15', title: 'APP 5: Price Impact Prediction', color: '#06FFA5' },
  { num: '16', title: 'SECTION 02: The Complex Plane', color: '#8338EC' },
  { num: '17', title: 'Analytic Functions & Markets', color: '#FF006E' },
  { num: '18', title: 'Conformal Mappings & Crypto', color: '#FFBE0B' },
  { num: '19', title: 'Singularities & Flash Crashes', color: '#3A86FF' },
  { num: '20', title: 'Series Expansions & Greeks', color: '#06FFA5' },
  { num: '21', title: 'Poles & Zeros', color: '#8338EC' },
  { num: '22', title: 'APP 6: Flash Crash Prediction', color: '#FF006E' },
  { num: '23', title: 'SECTION 03: Waves of Risk (Fourier)', color: '#FFBE0B' },
  { num: '24', title: 'Periodic Signals & Arbitrage', color: '#3A86FF' },
  { num: '25', title: 'Continuous Transforms & Volatility', color: '#06FFA5' },
  { num: '26', title: 'SECTION 04: HFT Sandbox', color: '#8338EC' },
  { num: '27', title: 'Integrated Simulation Engine', color: '#FF006E' },
  { num: '28', title: 'ARTIFACT: Market Stability Map (Pole-Zero)', color: '#FFBE0B' },
  { num: '29', title: 'ARTIFACT: Convolution Output', color: '#3A86FF' },
  { num: '30', title: 'C++ Implementation', color: '#06FFA5' },
  { num: '31', title: 'Engineering Summary Table', color: '#8338EC' },
  { num: '32', title: 'Future Horizons', color: '#FF006E' },
  { num: '33', title: 'Conclusion & Credits', color: '#FFBE0B' },
];

interface SlideData { id: number; content: React.ReactNode; }

// ============================================================
// ALL SLIDES
// ============================================================
const buildSlides = (goToSlide: (i: number) => void): SlideData[] => [

  // SLIDE 0 — INDEX
  {
    id: 0,
    content: (
      <div className="flex flex-col items-center w-full max-w-5xl mx-auto gap-4">
        <SlideTitle color="#8338EC" size="1.6rem">INDEX // TABLE OF CONTENTS</SlideTitle>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
          {INDEX_DATA.slice(1).map((item, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i + 1)}
              style={{
                background: 'rgba(0,0,0,0.6)',
                border: `1px solid ${item.color}55`,
                padding: '8px 10px',
                display: 'flex', alignItems: 'center', gap: 8,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = item.color)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = `${item.color}55`)}
            >
              <span style={{ fontFamily: "'Press Start 2P', cursive", color: item.color, fontSize: '0.5rem', flexShrink: 0 }}>{item.num}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#c0c0d0', fontSize: '0.7rem', lineHeight: 1.3 }}>{item.title}</span>
            </button>
          ))}
        </div>
      </div>
    ),
  },

  // SLIDE 1 — The Frequency Revolution
  {
    id: 1,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-4">
        <div className="text-center mb-1" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.6rem', letterSpacing: '4px' }}>
          LAPLACE TRANSFORMS &amp; THE CALCULUS OF HIGH FREQUENCY TRADE
        </div>
        <SlideTitle color="#FF006E" size="2.2rem">THE FREQUENCY<br />REVOLUTION</SlideTitle>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.85rem', textAlign: 'center', marginBottom: 4 }}>
          B.Tech Semester IV — Complex Variables &amp; Transforms — Computer Engineering Dept. — AY 2025–26
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Pivot" color="#3A86FF">
            Moving beyond textbook circuits — we apply <Tag>s-domain</Tag> analysis to <GlowText color="#06FFA5">Market Microstructure</GlowText>.
            <br /><br />
            Liquidity is modeled as a continuous fluid signal. Price discovery becomes a frequency-domain problem. Volatility becomes spectral density.
          </Panel>
          <Panel title="Engineering Precision" color="#8338EC">
            Mastering the integration of Complex Variables and Laplace to solve non-linear price evolution in <GlowText color="#FFBE0B">microsecond latency</GlowText> environments.
            <br /><br />
            Objective: Zero-lag alpha extraction from noisy ticker data using algebraic s-domain architectures.
          </Panel>
        </div>
        <div className="flex gap-2 mt-1">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={14} />)}
        </div>
      </div>
    ),
  },

  // SLIDE 2 — Course Objectives
  {
    id: 2,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-4">
        <SlideTitle color="#06FFA5">COURSE OBJECTIVES</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Objective 1 — Complex Variables" color="#FF006E">
            Deep understanding of Cauchy-Riemann equations, analytic functions, and harmonic analysis — the mathematical foundation of all continuous systems.
          </Panel>
          <Panel title="Objective 2 — Laplace Engine" color="#FFBE0B">
            Master the Laplace transform as the core HFT signal processing engine. Transform differential equations into O(1) algebraic operations.
          </Panel>
          <Panel title="Objective 3 — Fourier Analysis" color="#3A86FF">
            Apply Fourier Series and Continuous Transforms to decompose market microstructure cycles — separating signal from noise across frequency bands.
          </Panel>
          <Panel title="Objective 4 — Engineering Bridge" color="#8338EC">
            Build the bridge from B.Tech mathematics to real HFT infrastructure. Our C++ implementations run Laplace filters at <GlowText color="#06FFA5">sub-microsecond latency</GlowText>.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 3 — Presentation Roadmap
  {
    id: 3,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-4">
        <SlideTitle color="#FFBE0B">PRESENTATION ROADMAP</SlideTitle>
        <Panel title="Syllabus Integration" color="#FFBE0B" className="w-full">
          Each section of this presentation maps directly to a Unit in the CVT syllabus. Theory and Application slides alternate throughout.
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Unit 1 — Complex Differentiation" color="#FF006E">
            Analytic Functions, Cauchy-Riemann Equations, Harmonic Functions.<br /><br />
            <GlowText color="#FF006E">HFT Link:</GlowText> Smoothness of trading surfaces — if the price surface isn't analytic, arbitrage models fail due to singularities.
          </Panel>
          <Panel title="Unit 2 — Complex Integration" color="#8338EC">
            Residue Theorem, Singularities, Poles &amp; Zeros.<br /><br />
            <GlowText color="#8338EC">HFT Link:</GlowText> Flash crash prediction — poles in the RHP signal exponentially growing price instability.
          </Panel>
          <Panel title="Unit 3 — Laplace Transforms" color="#06FFA5">
            The HFT Engine. Unilateral Laplace, Transfer Functions, Convolution, Stability.<br /><br />
            <GlowText color="#06FFA5">HFT Link:</GlowText> From tick filters to iceberg detection to circuit breaker modeling.
          </Panel>
          <Panel title="Units 4/5 — Fourier Series & Transforms" color="#3A86FF">
            Dirichlet conditions, Fourier Sine/Cosine, Spectral Density.<br /><br />
            <GlowText color="#3A86FF">HFT Link:</GlowText> Periodic arbitrage, volatility smile pricing, market cycle decomposition.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 4 — Strategic Pivot
  {
    id: 4,
    content: (
      <div className="flex flex-col items-center w-full max-w-3xl mx-auto gap-4">
        <SlideTitle color="#3A86FF">THE STRATEGIC PIVOT</SlideTitle>
        <Panel title="Beyond Basic Damping" color="#3A86FF" className="w-full">
          Traditional engineering applies these tools to mechanical springs and RC circuits. Our pivot applies the <em>same mathematics</em> to <GlowText color="#FF006E">Market Liquidity</GlowText> and <GlowText color="#06FFA5">Network Latency</GlowText>.
          <br /><br />
          The "damping" we study is not physical friction — it is the absorption of large orders by market makers. The "frequency" is not Hertz — it is the oscillation frequency of bid-ask spreads in microsecond windows.
        </Panel>
        <Panel title="Why This Matters" color="#FF006E" className="w-full">
          The 2010 Flash Crash, Knight Capital's 2012 algorithmic meltdown, the 2020 VIX spike — all are, at their mathematical core, <Tag>STABILITY</Tag> failures in dynamic systems. The tools of Unit 3 can predict them before they happen.
        </Panel>
        <Panel title="The Exam vs The Edge" color="#FFBE0B" className="w-full">
          Textbook: Solve the differential equation and find the time-domain response. HFT Reality: Transform everything to s-domain, multiply algebraically, get the answer in O(1). <GlowText color="#FFBE0B">Same mathematics. Microsecond execution.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 5 — SECTION 01 TITLE CARD
  {
    id: 5,
    content: (
      <div className="flex flex-col items-center w-full max-w-2xl mx-auto gap-5 text-center">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.65rem', letterSpacing: '5px' }}>[ LOADING SECTION_01 ]</div>
        <SlideTitle color="#FF006E" size="3rem">SECTION 01</SlideTitle>
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '1rem', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>
          THE CALCULUS OF SIGNALS<br />
          <span style={{ fontSize: '0.7rem', color: '#3A86FF' }}>(LAPLACE)</span>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '1rem', maxWidth: 500, lineHeight: 1.7 }}>
          Transitioning from Time-Domain Differential Equations to <GlowText color="#3A86FF">s-Domain Algebraic Architectures</GlowText> for microsecond-grade signal processing.
        </div>
        <div className="flex gap-3 mt-3">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={18} />)}
        </div>
      </div>
    ),
  },

  // SLIDE 6 — THEORY 1: The Laplace Transform
  {
    id: 6,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>THEORY 1</div>
        <SlideTitle color="#06FFA5">THE LAPLACE TRANSFORM</SlideTitle>
        <MathBlock>{'ℒ{f(t)} = F(s) = ∫₀^∞ e^(−st) · f(t) dt'}</MathBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Variable Analysis — s = σ + jω" color="#3A86FF">
            <GlowText color="#FF006E">σ (Sigma)</GlowText> — The damping factor. Controls how quickly transients decay. In HFT: rate of volatility absorption after an impulse.
            <br /><br />
            <GlowText color="#06FFA5">ω (Omega)</GlowText> — Angular frequency of oscillations. In HFT: the "heartbeat" of price discovery cycles — the underlying rhythm of the market.
          </Panel>
          <Panel title="Unilateral & Causal Logic" color="#8338EC">
            Financial markets are <GlowText color="#FFBE0B">Causal Systems</GlowText>. Integration begins at t = 0 because price formation depends only on the observable past and present.
            <br /><br />
            Future information is inaccessible — the Laplace transform respects this fundamental causality constraint. No lookahead, no future prices.
          </Panel>
        </div>
        <Panel title="Why s-Domain?" color="#FF006E" className="w-full">
          In time-domain, analyzing system behavior requires solving differential equations. In s-domain, it reduces to polynomial algebra. <GlowText color="#FFBE0B">Speed improvement: from O(N²) integrals to O(1) multiplication.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 7 — APP 1: Market Velocity Filter
  {
    id: 7,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 1</div>
        <SlideTitle color="#3A86FF">MARKET VELOCITY FILTER</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Standard B.Tech Context" color="#8338EC">
            Laplace is classically used to solve 1st-order differential equations — capacitor charging in RC circuits, velocity of falling objects with drag.
            <MathBlock color="#8338EC">{'I = C · (dV/dt)  →  I = C · s · V(s)'}</MathBlock>
            Transforming gives an algebraic equation, not a differential one.
          </Panel>
          <Panel title="HFT Strategic Pivot" color="#FFBE0B">
            Raw tick data contains <GlowText color="#FF006E">micro-jitter</GlowText> — noise from latency variations, spoofed orders, and liquidity flickering.
            <br /><br />
            We design a Low-Pass Filter in s-domain: <Tag>H(s) = a/(s + a)</Tag>. This removes noise below a cutoff frequency, leaving only the <GlowText color="#06FFA5">Alpha Trend</GlowText>.
          </Panel>
        </div>
        <Panel title="Transfer Function Design" color="#06FFA5" className="w-full">
          H(s) = a/(s + a) maps to a discrete IIR filter: <Tag>y[n] = α·x[n] + (1−α)·y[n−1]</Tag>. The parameter α controls the latency/noise tradeoff — the central tuning problem of every HFT signal stack. Higher α = faster, noisier. Lower α = smoother, laggier.
        </Panel>
      </div>
    ),
  },

  // SLIDE 8 — THEORY 2: Dirac Delta
  {
    id: 8,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>THEORY 2</div>
        <SlideTitle color="#FFBE0B">DIRAC DELTA FUNCTION δ(t)</SlideTitle>
        <MathBlock color="#FFBE0B">{'ℒ{δ(t)} = 1          ∫₋∞^∞ δ(t) dt = 1'}</MathBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Definition" color="#3A86FF">
            An impulse with infinite amplitude, zero width, and a total area of exactly one. Represents an instantaneous, concentrated shock.
            <br /><br />
            Sifting Property: <Tag>∫ f(t) δ(t − t₀) dt = f(t₀)</Tag>. The Dirac delta "samples" any function at the point of impulse.
          </Panel>
          <Panel title="Transfer Function Insight" color="#06FFA5">
            When a system is excited by δ(t), its output is the <GlowText color="#FFBE0B">Impulse Response</GlowText> — which completely characterizes the system.
            <br /><br />
            <Tag>H(s) = Y(s)/X(s)</Tag> — when X(s) = 1 (the Laplace of δ(t)), the output IS the transfer function. The impulse reveals the system's true nature.
          </Panel>
        </div>
        <Panel title="Laplace of δ(t − a)" color="#FF006E" className="w-full">
          A shifted impulse: <GlowText color="#FF006E">ℒ&#123;δ(t − a)&#125; = e^(−as)</GlowText>. The exponential decay in s-domain encodes the time shift. This is the mathematical basis for latency-adjusted impulse modeling in HFT execution.
        </Panel>
      </div>
    ),
  },

  // SLIDE 9 — APP 2: Iceberg Detection
  {
    id: 9,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 2</div>
        <SlideTitle color="#FF006E">ICEBERG ORDER DETECTION</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mechanical Analog" color="#8338EC">
            A hammer strike on a pendulum. We observe the oscillation frequency and damping envelope to infer the hidden mass and friction coefficients — parameters we cannot measure directly.
            <br /><br />
            The impulse response <em>encodes the hidden parameters</em> of the system.
          </Panel>
          <Panel title="HFT Execution Reality" color="#FF006E">
            An <GlowText color="#FF006E">Iceberg Order</GlowText> hides 90%+ of its size. The visible portion executes as a Dirac impulse — instantaneous, concentrated, then gone.
            <br /><br />
            HFT algorithms model the "ripples" decaying back to mean price using Laplace damping coefficients. The decay rate reveals the hidden size.
          </Panel>
        </div>
        <Panel title="Mathematical Signature of a Whale" color="#FFBE0B" className="w-full">
          A standard market order produces shallow, fast-decaying ripples. A whale Iceberg produces slow, deep ripples — a longer time constant τ = 1/σ in the Laplace response. By measuring τ from live tick data, HFT engines infer institutional order presence <GlowText color="#FFBE0B">before the full order is revealed.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 10 — THEORY 3: Unit Step
  {
    id: 10,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>THEORY 3</div>
        <SlideTitle color="#06FFA5">UNIT STEP FUNCTION u(t)</SlideTitle>
        <MathBlock>{'ℒ{u(t)} = 1/s          u(t) = 0 for t < 0,  1 for t ≥ 0'}</MathBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Properties" color="#3A86FF">
            The unit step represents a <GlowText color="#FFBE0B">permanent regime shift</GlowText>. Unlike the Dirac delta (instantaneous), the step persists indefinitely after t = 0.
            <br /><br />
            Ramp Function: <Tag>ℒ{'{t · u(t)}'} = 1/s²</Tag><br />
            Delayed Step: <Tag>ℒ{'{u(t − a)}'} = e^(−as)/s</Tag>
          </Panel>
          <Panel title="Superposition with Dirac" color="#8338EC">
            The unit step is the integral of the Dirac delta:
            <MathBlock color="#8338EC">{'u(t) = ∫₋∞ᵗ δ(τ) dτ'}</MathBlock>
            In s-domain: <Tag>U(s) = 1/s = (1) · (1/s)</Tag> — the product of the Dirac transform and an integrator.
          </Panel>
        </div>
        <Panel title="Standard vs HFT" color="#FF006E" className="w-full">
          <Tag>ENGINEERING:</Tag> DC voltage switch-on in a circuit — the voltage rises instantly from 0 to V₀ and stays there.
          <br />
          <Tag>HFT:</Tag> A <GlowText color="#FFBE0B">Circuit Breaker</GlowText> trigger or a permanent price re-rating after major news. The algorithm must detect regime transitions in real-time and adapt position sizing accordingly.
        </Panel>
      </div>
    ),
  },

  // SLIDE 11 — APP 3: Circuit Breakers
  {
    id: 11,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 3</div>
        <SlideTitle color="#8338EC">CIRCUIT BREAKERS &amp; REGIME SHIFTS</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Exchange Circuit Breaker Mechanics" color="#8338EC">
            NYSE Rule 80B: If S&amp;P 500 drops 7%, trading halts for 15 minutes. This is a <GlowText color="#FFBE0B">Unit Step Perturbation</GlowText> in market state — a permanent shift from "Open" to "Halted" regime.
            <br /><br />
            The system response to this step encodes how liquidity recovers after the halt.
          </Panel>
          <Panel title="Modeling Re-Entry" color="#FF006E">
            When markets reopen, the price discovery process is modeled as a step response:
            <MathBlock color="#FF006E">{'Y(s) = H(s) · (1/s)'}</MathBlock>
            H(s) encodes the market microstructure — HFTs must pre-compute optimal re-entry based on this response before the halt ends.
          </Panel>
        </div>
        <Panel title="News-Driven Permanent Re-Rating" color="#3A86FF" className="w-full">
          When the Fed announces a surprise rate cut, price moves are not random — they follow the step response of a 2nd-order system. HFT firms with pre-computed H(s) models can position within milliseconds of the announcement, before slower participants process the news semantically. This is the <GlowText color="#3A86FF">mathematics of the information advantage.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 12 — THEORY 4: Frequency Shifting
  {
    id: 12,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>THEORY 4</div>
        <SlideTitle color="#FFBE0B">FREQUENCY SHIFTING</SlideTitle>
        <MathBlock color="#FFBE0B">{'ℒ{e^(at) · f(t)} = F(s − a)          (First Shifting Theorem)'}</MathBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Interpretation" color="#3A86FF">
            Multiplying f(t) by an exponential e^(at) in the time domain shifts the entire transform F(s) by value <Tag>a</Tag> along the real axis of the s-plane.
            <br /><br />
            Second Shifting Theorem: <Tag>ℒ{'{f(t − a) · u(t − a)}'} = e^(−as) · F(s)</Tag>. A time delay maps to exponential multiplication.
          </Panel>
          <Panel title="Time Scaling Property" color="#8338EC">
            <Tag>ℒ{'{f(at)}'} = (1/a) · F(s/a)</Tag>
            <br /><br />
            Compressing the time axis stretches the s-domain. This is the mathematical bridge between different trading timeframes — from HFT microsecond scale to daily macro.
          </Panel>
        </div>
        <Panel title="Derivative in s-Domain" color="#06FFA5" className="w-full">
          <GlowText color="#06FFA5">ℒ&#123;f'(t)&#125; = s · F(s) − f(0)</GlowText>
          <br /><br />
          Differentiation in time domain = multiplication by s in s-domain. Converting momentum equations (d/dt of price) from calculus to algebra. This is why HFT momentum signals can be computed in O(1) — not O(N) numerical differentiation.
        </Panel>
      </div>
    ),
  },

  // SLIDE 13 — APP 4: Network Latency
  {
    id: 13,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 4</div>
        <SlideTitle color="#FF006E">NETWORK LATENCY MODELING</SlideTitle>
        <Panel title="The Latency Problem" color="#FF006E" className="w-full">
          Market data travels at near light-speed but not instantaneously. A co-located HFT server at NYSE has &lt;50μs round-trip. A retail trader in Mumbai may have 200ms. This time delay is modeled by the <GlowText color="#FFBE0B">Second Shifting Theorem</GlowText>.
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Model" color="#3A86FF">
            If optimal signal is f(t) and network latency is τ milliseconds:
            <MathBlock color="#3A86FF">{'Received Signal = f(t − τ) · u(t − τ)'}</MathBlock>
            In s-domain: <Tag>F_delayed(s) = e^(−τs) · F(s)</Tag>
          </Panel>
          <Panel title="Alpha Decay Equation" color="#8338EC">
            Every millisecond of latency causes exponential alpha decay:
            <MathBlock color="#8338EC">{'Alpha(τ) = Alpha₀ · e^(−λτ)'}</MathBlock>
            λ is the competition decay constant — how fast competing HFTs extract the edge. In liquid markets, τ = 1ms can mean 0% alpha remaining.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 14 — THEORY 5: Convolution
  {
    id: 14,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>THEORY 5</div>
        <SlideTitle color="#06FFA5">CONVOLUTION THEOREM</SlideTitle>
        <MathBlock>{'ℒ{f(t) * g(t)} = F(s) · G(s)          [Time convolution → s-domain multiplication]'}</MathBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Time Domain Convolution" color="#FF006E">
            The convolution integral: <Tag>(f * g)(t) = ∫₀ᵗ f(τ) g(t − τ) dτ</Tag>
            <br /><br />
            For N data points: O(N²) operations. For N = 1,000,000 ticks: <GlowText color="#FF006E">10¹² operations</GlowText>. At 10⁹ ops/sec: 1000 seconds. Completely unusable for HFT.
          </Panel>
          <Panel title="s-Domain Multiplication" color="#06FFA5">
            The same operation in s-domain: <Tag>Y(s) = F(s) · G(s)</Tag>
            <br /><br />
            O(1) multiplication. Same result. <GlowText color="#06FFA5">Zero latency impact.</GlowText> This is why Laplace is not a theoretical nicety — it is a practical necessity for any real-time signal processing system.
          </Panel>
        </div>
        <Panel title="Parseval's Theorem Link" color="#FFBE0B" className="w-full">
          Energy conservation under Laplace: the total energy of a signal is preserved through the transform. This guarantees that the convolution shortcut does not introduce information loss — the s-domain multiplication is mathematically exact, not approximate.
        </Panel>
      </div>
    ),
  },

  // SLIDE 15 — APP 5: Price Impact
  {
    id: 15,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 5</div>
        <SlideTitle color="#3A86FF">PRICE IMPACT PREDICTION</SlideTitle>
        <Panel title="The Model" color="#3A86FF" className="w-full">
          Price impact is the market's response to an order flow signal. If Order Flow is f(t) and Market Depth is g(t), then Price Change is their convolution. In s-domain:
          <MathBlock color="#3A86FF">{'ΔP(s) = OrderFlow(s) · MarketDepth(s)'}</MathBlock>
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="C++ Speed Advantage" color="#8338EC">
            Using the Eigen linear algebra library, s-domain multiplication of dense order-book matrices runs at native SIMD speed — vectorized across all available CPU cores.
            <br /><br />
            This enables real-time price impact computation for thousands of instruments simultaneously.
          </Panel>
          <Panel title="Optimal Execution" color="#06FFA5">
            Given an order to execute, the convolution model answers: "How do I split this order to minimize price impact?" — the <GlowText color="#06FFA5">TWAP/VWAP optimization problem</GlowText>.
            <br /><br />
            Inverse Laplace maps the s-domain solution back to a time-domain execution schedule.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 16 — SECTION 02 TITLE CARD
  {
    id: 16,
    content: (
      <div className="flex flex-col items-center w-full max-w-2xl mx-auto gap-5 text-center">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.65rem', letterSpacing: '5px' }}>[ LOADING SECTION_02 ]</div>
        <SlideTitle color="#8338EC" size="3rem">SECTION 02</SlideTitle>
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.95rem', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>
          THE COMPLEX PLANE<br />
          <span style={{ fontSize: '0.7rem', color: '#3A86FF' }}>(UNITS 1 &amp; 2)</span>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '1rem', maxWidth: 500, lineHeight: 1.7 }}>
          Complex Differentiation, Analytic Functions, Residue Theorem — and their role in <GlowText color="#FF006E">Flash Crash Prediction</GlowText>.
        </div>
        <div className="flex gap-3 mt-3">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={18} />)}
        </div>
      </div>
    ),
  },

  // SLIDE 17 — Analytic Functions & Markets
  {
    id: 17,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#FF006E">1.1 ANALYTIC FUNCTIONS &amp; MARKETS</SlideTitle>
        <Panel title="Cauchy-Riemann Conditions" color="#FF006E" className="w-full">
          A function f(z) = u(x,y) + iv(x,y) is analytic if and only if:
          <MathBlock color="#FF006E">{'∂u/∂x = ∂v/∂y          ∂u/∂y = −∂v/∂x'}</MathBlock>
          At every point in its domain. Analytic functions are infinitely differentiable and conformal (angle-preserving). They represent "smooth" systems — no hidden discontinuities.
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Harmonic Functions" color="#3A86FF">
            The real and imaginary parts of an analytic function are both harmonic: <Tag>∇²u = 0</Tag>.
            <br /><br />
            Harmonic functions describe the smoothest possible price surfaces — no arbitrage, no free lunch.
          </Panel>
          <Panel title="HFT: Trading Surface Smoothness" color="#8338EC">
            If the price surface is analytic, our arbitrage models work. If it has singularities (non-analytic points), the models break — gaps, halts, dislocations.
            <br /><br />
            <GlowText color="#FFBE0B">Monitoring analyticity = monitoring arbitrage risk.</GlowText>
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 18 — Conformal Mappings
  {
    id: 18,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#FFBE0B">1.2 CONFORMAL MAPPINGS</SlideTitle>
        <Panel title="Möbius Transformation" color="#FFBE0B" className="w-full">
          <GlowText color="#FFBE0B">w = (az + b)/(cz + d)</GlowText> — the Möbius transformation maps circles to circles (and lines) in the complex plane. It is the most general analytic bijection of the Riemann sphere.
          <MathBlock color="#FFBE0B">{'w(z) = (az + b) / (cz + d)          ad − bc ≠ 0'}</MathBlock>
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Mathematical Properties" color="#3A86FF">
            Conformal mappings preserve angles locally. Complex, curved domains can be mapped to simpler geometries — the unit disk, the upper half-plane — where known solutions exist.
          </Panel>
          <Panel title="HFT: Crypto Correlation Linearization" color="#8338EC">
            Crypto asset correlations are highly non-linear — BTC moves affect ETH affects altcoins in complex, asymmetric ways.
            <br /><br />
            Möbius transformations linearize these spaces, making <GlowText color="#06FFA5">multi-asset risk management tractable</GlowText>.
          </Panel>
        </div>
        <Panel title="The Schwarz-Christoffel Mapping" color="#06FFA5" className="w-full">
          Maps the upper half-plane to arbitrary polygon-shaped domains. Used in options pricing to handle exotic payoff geometries — barrier options, Asian options, look-back options — by transforming the problem domain to a space with known analytical solutions.
        </Panel>
      </div>
    ),
  },

  // SLIDE 19 — Singularities & Residues
  {
    id: 19,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#3A86FF">2.1 SINGULARITIES &amp; RESIDUES</SlideTitle>
        <Panel title="Types of Singularities" color="#3A86FF" className="w-full">
          <Tag>REMOVABLE</Tag> — The limit exists but the function is undefined at the point. Patchable.<br />
          <Tag>POLE (order n)</Tag> — <GlowText color="#FF006E">f(z) → ∞</GlowText> as z approaches the point. The most important for HFT.<br />
          <Tag>ESSENTIAL</Tag> — f(z) takes every complex value infinitely often near the point. Unpredictable chaos.
        </Panel>
        <Panel title="Cauchy Residue Theorem" color="#FFBE0B" className="w-full">
          <MathBlock color="#FFBE0B">{'∮ f(z) dz = 2πi · Σ Res(f, zₖ)'}</MathBlock>
          The integral around a closed contour equals 2πi times the sum of residues inside. This converts complex integrals into simple pole evaluations — the basis of fast Inverse Laplace computation.
        </Panel>
        <Panel title="HFT: Flash Crash Identification" color="#FF006E" className="w-full">
          Poles in the Right-Half Plane indicate unstable, exponentially growing behavior. A system with an RHP pole has UNBOUNDED response to bounded input — the definition of a flash crash. <GlowText color="#FF006E">Residue analysis gives us advance warning.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 20 — Series Expansions
  {
    id: 20,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#06FFA5">2.2 SERIES EXPANSIONS</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Taylor Series" color="#06FFA5">
            Valid in a disk where f(z) is analytic:
            <MathBlock color="#06FFA5">{'f(z) = Σₙ aₙ(z − z₀)ⁿ          aₙ = f⁽ⁿ⁾(z₀)/n!'}</MathBlock>
            HFT: First-order approximation of option price change = Delta. Second-order = Gamma. These are the <GlowText color="#FFBE0B">Greeks</GlowText>.
          </Panel>
          <Panel title="Laurent Series" color="#8338EC">
            Valid in an annular region (including around poles):
            <MathBlock color="#8338EC">{'f(z) = Σₙ cₙ(z − z₀)ⁿ          n ∈ ℤ'}</MathBlock>
            The principal part (negative powers) encodes pole behavior. Residue = coefficient c₋₁.
          </Panel>
        </div>
        <Panel title="High-Order Greeks in Options Markets" color="#FF006E" className="w-full">
          Using Taylor series expansion of option price V(S, σ, t) around current market state:
          <MathBlock color="#FF006E">{'ΔV ≈ Δ·ΔS + (Γ/2)·ΔS² + Vega·Δσ + Θ·Δt + ...'}</MathBlock>
          Each coefficient is a Greek. <GlowText color="#FF006E">Volga (∂²V/∂σ²)</GlowText> and <GlowText color="#FFBE0B">Vanna (∂²V/∂S∂σ)</GlowText> are high-order Greeks — the Laurent series coefficients of the vol surface. They matter when volatility itself is volatile.
        </Panel>
      </div>
    ),
  },

  // SLIDE 21 — Poles and Zeros
  {
    id: 21,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#8338EC">POLES AND ZEROS</SlideTitle>
        <Panel title="Pole-Zero Analysis" color="#8338EC" className="w-full">
          Given transfer function H(s) = N(s)/D(s):
          <br />
          <Tag>ZEROS</Tag> = roots of N(s). System output cancels at these frequencies.<br />
          <Tag>POLES</Tag> = roots of D(s). System output diverges at these frequencies.
          <MathBlock color="#8338EC">{'H(s) = K · ∏(s − zᵢ) / ∏(s − pⱼ)'}</MathBlock>
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          <Panel title="LHP Poles" color="#06FFA5">
            Re(s) &lt; 0<br />
            <GlowText color="#06FFA5">STABLE</GlowText><br /><br />
            System decays to equilibrium after any disturbance. Mean-reverting market.
          </Panel>
          <Panel title="Imaginary Axis Poles" color="#FFBE0B">
            Re(s) = 0<br />
            <GlowText color="#FFBE0B">MARGINAL</GlowText><br /><br />
            Sustained oscillation without growth or decay. Volatile but bounded market.
          </Panel>
          <Panel title="RHP Poles" color="#FF006E">
            Re(s) &gt; 0<br />
            <GlowText color="#FF006E">UNSTABLE</GlowText><br /><br />
            Exponential divergence. Flash crash territory. Immediate circuit breaker required.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 22 — APP 6: Flash Crash Prediction
  {
    id: 22,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>APPLICATION 6</div>
        <SlideTitle color="#FF006E">FLASH CRASH PREDICTION</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Pole Migration Tracking" color="#3A86FF">
            As liquidity dries up, the system's poles migrate rightward in the s-plane. Daily monitoring tracks this migration across the trading session.
            <br /><br />
            <Tag>GREEN ZONE:</Tag> Poles at Re(s) &lt; −0.5. Stable, mean-reverting.<br />
            <Tag>YELLOW ZONE:</Tag> Poles near Re(s) = 0. Volatile, marginal stability.<br />
            <Tag>RED ZONE:</Tag> Poles at Re(s) &gt; 0. Imminent flash crash.
          </Panel>
          <Panel title="Real Historical Context" color="#FF006E">
            May 6, 2010 Flash Crash: Dow fell 9% in minutes. Analysis shows market microstructure poles crossed into RHP as automated sell algorithms triggered liquidity withdrawal cascades.
            <br /><br />
            Knight Capital 2012: Software bug introduced RHP poles into their execution system — <GlowText color="#FF006E">$440M loss in 45 minutes.</GlowText>
          </Panel>
        </div>
        <div className="w-full mt-1 py-3 text-center" style={{ background: 'rgba(255,0,110,0.08)', border: '2px solid #FF006E', boxShadow: '0 0 20px rgba(255,0,110,0.3)', fontFamily: "'JetBrains Mono', monospace", color: '#FF006E', fontSize: '0.85rem', letterSpacing: '2px' }}>
          [SYSTEM_ALERT] POLE_DRIFT_DETECTED → Re(s) = +0.23 → STABILITY_CRITICAL → INITIATING_CIRCUIT_BREAKER
        </div>
      </div>
    ),
  },

  // SLIDE 23 — SECTION 03 TITLE CARD
  {
    id: 23,
    content: (
      <div className="flex flex-col items-center w-full max-w-2xl mx-auto gap-5 text-center">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.65rem', letterSpacing: '5px' }}>[ LOADING SECTION_03 ]</div>
        <SlideTitle color="#3A86FF" size="3rem">SECTION 03</SlideTitle>
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.95rem', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>
          WAVES OF RISK<br />
          <span style={{ fontSize: '0.7rem', color: '#06FFA5' }}>(FOURIER)</span>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '1rem', maxWidth: 500, lineHeight: 1.7 }}>
          Decomposing market cycles into frequency components using <GlowText color="#3A86FF">Fourier Series and Continuous Transforms</GlowText> for volatility analysis and periodic arbitrage.
        </div>
        <div className="flex gap-3 mt-3">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={18} />)}
        </div>
      </div>
    ),
  },

  // SLIDE 24 — Periodic Signals & Arbitrage
  {
    id: 24,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#FFBE0B">4.1 PERIODIC SIGNALS &amp; ARBITRAGE</SlideTitle>
        <Panel title="Fourier Series — Dirichlet Conditions" color="#FFBE0B" className="w-full">
          A periodic signal f(t) with period T can be represented as:
          <MathBlock color="#FFBE0B">{'f(t) = a₀/2 + Σₙ [aₙcos(nω₀t) + bₙsin(nω₀t)]          ω₀ = 2π/T'}</MathBlock>
          Euler's Formula: <Tag>e^(inθ) = cos(nθ) + i·sin(nθ)</Tag> — the bridge between exponential and trigonometric representations.
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Dirichlet Conditions" color="#3A86FF">
            A function can be expanded as a Fourier series if: (1) It is periodic, (2) It is absolutely integrable, (3) It has a finite number of discontinuities and extrema per period.
            <br /><br />
            Market prices satisfy these conditions during normal trading hours.
          </Panel>
          <Panel title="HFT: Periodic Arbitrage" color="#8338EC">
            Markets have recurring patterns: London Open (08:00 GMT), NY Open (14:30 GMT), FOMC announcements, quarterly options expiry.
            <br /><br />
            Fourier series decomposes these cycles — identifying periodic components for <GlowText color="#06FFA5">systematic periodic arbitrage</GlowText>.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 25 — Continuous Transforms & Volatility
  {
    id: 25,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#06FFA5">5.1 CONTINUOUS TRANSFORMS &amp; VOLATILITY</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Fourier Sine & Cosine Transforms" color="#06FFA5">
            For non-periodic signals on [0, ∞):
            <MathBlock color="#06FFA5">{'Fc(ω) = √(2/π) ∫₀^∞ f(t)cos(ωt) dt'}</MathBlock>
            <MathBlock color="#06FFA5">{'Fs(ω) = √(2/π) ∫₀^∞ f(t)sin(ωt) dt'}</MathBlock>
          </Panel>
          <Panel title="Spectral Density Analysis" color="#8338EC">
            The Power Spectral Density (PSD) of price returns:
            <MathBlock color="#8338EC">{'S(ω) = |F(ω)|²'}</MathBlock>
            Reveals which frequency components dominate market dynamics. High-frequency noise vs. low-frequency trends have different spectral signatures.
          </Panel>
        </div>
        <Panel title="HFT: Volatility Smile Pricing" color="#FFBE0B" className="w-full">
          The Characteristic Function of the risk-neutral price distribution:
          <MathBlock color="#FFBE0B">{'C(K,T) = (1/2) − (1/π) ∫₀^∞ Re[e^(−iu·log(K)) · φ(u)] / (iu) du'}</MathBlock>
          Using Fourier transforms to price options across all strikes simultaneously — the Carr-Madan formula. This turns the entire <GlowText color="#FFBE0B">volatility smile into a single Fourier integral.</GlowText>
        </Panel>
      </div>
    ),
  },

  // SLIDE 26 — SECTION 04 TITLE CARD
  {
    id: 26,
    content: (
      <div className="flex flex-col items-center w-full max-w-2xl mx-auto gap-5 text-center">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#8338EC', fontSize: '0.65rem', letterSpacing: '5px' }}>[ LOADING SECTION_04 ]</div>
        <SlideTitle color="#FF006E" size="3rem">SECTION 04</SlideTitle>
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.95rem', textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B', lineHeight: 1.8 }}>
          THE HFT SANDBOX<br />
          <span style={{ fontSize: '0.7rem', color: '#8338EC' }}>(SIMULATION)</span>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '1rem', maxWidth: 500, lineHeight: 1.7 }}>
          Integrated simulation engine combining all prior theory into a working <GlowText color="#FF006E">market stability analysis pipeline</GlowText>.
        </div>
        <div className="flex gap-3 mt-3">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={18} />)}
        </div>
      </div>
    ),
  },

  // SLIDE 27 — Integrated Simulation Engine
  {
    id: 27,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#8338EC">INTEGRATED SIMULATION ENGINE</SlideTitle>
        <Panel title="Pipeline Architecture" color="#8338EC" className="w-full">
          Three-stage processing pipeline combining all previously studied transforms:
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          <Panel title="Stage 1 — Input" color="#FFBE0B">
            Mixed signal composition:
            <br /><br />
            <Tag>δ(t) streams</Tag> — Whale trades, sudden large orders creating instantaneous liquidity shocks.
            <br /><br />
            <Tag>u(t) events</Tag> — News-driven step changes: earnings, rate decisions, macro data releases.
          </Panel>
          <Panel title="Stage 2 — Process" color="#3A86FF">
            C++ Eigen library performing s-domain matrix multiplication:
            <MathBlock color="#3A86FF">{'Output(s) = H(s) · Input(s)'}</MathBlock>
            SIMD-vectorized across 1000+ instrument transfer functions simultaneously at nanosecond latency.
          </Panel>
          <Panel title="Stage 3 — Output" color="#06FFA5">
            Real-time stability report:
            <br /><br />
            — Pole positions for each instrument<br />
            — Stability classification (LHP/Imaginary/RHP)<br />
            — Circuit breaker recommendation<br />
            — Residual alpha estimate
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 28 — ARTIFACT: Market Stability Map
  {
    id: 28,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>ARTIFACT: PS — POLE-ZERO ANALYSIS</div>
        <SlideTitle color="#06FFA5">MARKET STABILITY MAP</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Real-Time Pole Tracker" color="#06FFA5">
            A live complex-plane dashboard showing pole positions for the top 100 instruments.
            <br /><br />
            Poles migrate rightward as volatility increases, providing advance warning before prices visibly destabilize.
          </Panel>
          <Panel title="Zone Classification" color="#FF006E">
            <GlowText color="#06FFA5">GREEN ZONE</GlowText> — Re(s) &lt; −0.3: Stable, mean-reverting. Normal HFT operations.
            <br /><br />
            <GlowText color="#FFBE0B">AMBER ZONE</GlowText> — −0.3 ≤ Re(s) ≤ 0: Marginal. Reduce position sizing.
            <br /><br />
            <GlowText color="#FF006E">RED ZONE</GlowText> — Re(s) &gt; 0: Unstable. Imminent flash crash. Exit all positions.
          </Panel>
        </div>
        <Panel title="Why This Is Possible" color="#8338EC" className="w-full">
          Because market microstructure, when modeled with sufficient granularity, is a <GlowText color="#8338EC">deterministic dynamic system</GlowText>. The stochastic component (noise) is small relative to the system dynamics. Pole analysis extracts the deterministic backbone — the part that's predictable — from the noisy surface.
        </Panel>
      </div>
    ),
  },

  // SLIDE 29 — ARTIFACT: Convolution Output
  {
    id: 29,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <div style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.55rem', letterSpacing: '3px' }}>ARTIFACT — CONVOLUTION OUTPUT</div>
        <SlideTitle color="#3A86FF">CONVOLUTION DEMONSTRATION</SlideTitle>
        <Panel title="The Theorem in Action" color="#3A86FF" className="w-full">
          <MathBlock color="#3A86FF">{'(f * g)(t) = ∫₀ᵗ f(τ) · g(t − τ) dτ  ↔  F(s) · G(s)'}</MathBlock>
          Demonstrates in live simulation: Order Flow f(t) convolved with Market Depth Impulse Response g(t) yields Price Impact y(t).
        </Panel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Time Domain Computation" color="#FF006E">
            For a 1-second window at 1μs resolution: N = 1,000,000 samples.
            <br /><br />
            Time-domain convolution: O(N²) = 10¹² operations. At 3.2GHz: <GlowText color="#FF006E">312 seconds</GlowText>. Completely unusable.
          </Panel>
          <Panel title="s-Domain Computation" color="#06FFA5">
            FFT-based s-domain multiplication: O(N log N) = ~20,000,000 operations.
            <br /><br />
            At 3.2GHz: <GlowText color="#06FFA5">6.25 milliseconds</GlowText>. Workable but still too slow for HFT.
            <br /><br />
            With pre-computed transfer functions: O(1) per tick. <GlowText color="#06FFA5">Nanoseconds.</GlowText>
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 30 — C++ Implementation
  {
    id: 30,
    content: (
      <div className="flex flex-col items-center w-full max-w-3xl mx-auto gap-3">
        <SlideTitle color="#06FFA5">C++ HFT IMPLEMENTATION</SlideTitle>
        <div className="w-full p-5 text-left" style={{ background: '#000', border: '2px solid #06FFA5', boxShadow: '0 0 20px rgba(6,255,165,0.2)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.82rem', lineHeight: 1.85 }}>
          <div style={{ color: '#6a9955' }}>{'// H(s) = a/(s+a) — Low-Pass Laplace Filter, discrete-time IIR approximation'}</div>
          <div><span style={{ color: '#569cd6' }}>double </span><span style={{ color: '#dcdcaa' }}>applyLaplaceFilter</span><span style={{ color: '#fff' }}>(</span><span style={{ color: '#569cd6' }}>double </span><span style={{ color: '#9cdcfe' }}>rawTick</span><span style={{ color: '#fff' }}>, </span><span style={{ color: '#569cd6' }}>double </span><span style={{ color: '#9cdcfe' }}>alpha</span><span style={{ color: '#fff' }}>) {'{'}</span></div>
          <div><span style={{ color: '#fff' }}>&nbsp;&nbsp;</span><span style={{ color: '#569cd6' }}>static double </span><span style={{ color: '#9cdcfe' }}>prevFiltered</span><span style={{ color: '#fff' }}> = </span><span style={{ color: '#b5cea8' }}>0.0</span><span style={{ color: '#fff' }}>;</span></div>
          <div><span style={{ color: '#6a9955' }}>&nbsp;&nbsp;{'// Bilinear transform: s → 2(z−1)/(T(z+1)), alpha = aT/(2+aT)'}</span></div>
          <div><span style={{ color: '#9cdcfe' }}>&nbsp;&nbsp;prevFiltered</span><span style={{ color: '#fff' }}> = </span><span style={{ color: '#9cdcfe' }}>alpha</span><span style={{ color: '#fff' }}> * </span><span style={{ color: '#9cdcfe' }}>rawTick</span><span style={{ color: '#fff' }}> + (</span><span style={{ color: '#b5cea8' }}>1.0</span><span style={{ color: '#fff' }}> - </span><span style={{ color: '#9cdcfe' }}>alpha</span><span style={{ color: '#fff' }}>) * </span><span style={{ color: '#9cdcfe' }}>prevFiltered</span><span style={{ color: '#fff' }}>;</span></div>
          <div><span style={{ color: '#c586c0' }}>&nbsp;&nbsp;return </span><span style={{ color: '#9cdcfe' }}>prevFiltered</span><span style={{ color: '#fff' }}>;</span></div>
          <div><span style={{ color: '#fff' }}>{'}'}</span></div>
          <br />
          <div style={{ color: '#6a9955' }}>{'// Pole stability check — called after each market shock'}</div>
          <div><span style={{ color: '#569cd6' }}>bool </span><span style={{ color: '#dcdcaa' }}>isMarketStable</span><span style={{ color: '#fff' }}>(</span><span style={{ color: '#569cd6' }}>double </span><span style={{ color: '#9cdcfe' }}>poleRealPart</span><span style={{ color: '#fff' }}>) {'{'}</span></div>
          <div><span style={{ color: '#c586c0' }}>&nbsp;&nbsp;return </span><span style={{ color: '#9cdcfe' }}>poleRealPart</span><span style={{ color: '#fff' }}> &lt; </span><span style={{ color: '#b5cea8' }}>0.0</span><span style={{ color: '#fff' }}>; </span><span style={{ color: '#6a9955' }}>// LHP ↔ BIBO stable</span></div>
          <div><span style={{ color: '#fff' }}>{'}'}</span></div>
        </div>
        <Panel title="Implementation Notes" color="#8338EC" className="w-full">
          H(s) = α/(s+α) discretized via Euler method. Alpha controls the filter cutoff. <GlowText color="#FFBE0B">This single parameter is the core HFT signal tuning problem</GlowText> — higher alpha = faster reaction but noisier; lower alpha = cleaner but delayed.
        </Panel>
      </div>
    ),
  },

  // SLIDE 31 — Engineering Summary Table
  {
    id: 31,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-3">
        <SlideTitle color="#06FFA5">ENGINEERING SUMMARY TABLE</SlideTitle>
        <div className="w-full overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.88rem', background: 'rgba(0,0,0,0.6)' }}>
            <thead>
              <tr>
                {['TOOL', 'STANDARD', 'HFT APPLICATION', 'STABILITY'].map(h => (
                  <th key={h} style={{ padding: '14px', color: '#06FFA5', borderBottom: '3px solid #06FFA5', fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', textAlign: 'left' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Laplace Transform', 'RC Circuit analysis', 'Alpha tick filter H(s)', 'STABLE'],
                ['Dirac Delta δ(t)', 'Hammer strike impulse', 'Whale order detection', 'STABLE'],
                ['Unit Step u(t)', 'DC voltage switch', 'Circuit breakers / news', 'MARGINAL'],
                ['Freq. Shift e^(at)', 'Modulation theory', 'Latency model / alpha decay', 'STABLE'],
                ['Convolution *', 'Signal mixing theory', 'O(1) price impact predict', 'STABLE'],
                ['Analytic Functions', 'Potential theory', 'Arbitrage surface smooth.', 'STABLE'],
                ['Möbius Transform', 'Conformal mapping', 'Crypto correlation linear.', 'STABLE'],
                ['Complex Poles', 'Resonance detection', 'Flash crash early warning', 'CRITICAL'],
                ['Taylor/Laurent', 'Series approximation', 'High-order Greeks (Volga)', 'STABLE'],
                ['Fourier Series', 'Signal decomposition', 'Periodic arb. cycles', 'STABLE'],
                ['Fourier Transform', 'Spectral analysis', 'Volatility smile pricing', 'STABLE'],
                ['Inverse Laplace', 'Signal reconstruction', 'Microsecond trade schedule', 'STABLE'],
              ].map(([tool, eng, hft, stab], i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(131,56,236,0.2)' }}>
                  <td style={{ padding: '10px 14px', color: '#FFBE0B' }}>{tool}</td>
                  <td style={{ padding: '10px 14px', color: '#8b8baa' }}>{eng}</td>
                  <td style={{ padding: '10px 14px', color: '#06FFA5' }}>{hft}</td>
                  <td style={{ padding: '10px 14px', color: stab === 'CRITICAL' ? '#FF006E' : stab === 'MARGINAL' ? '#FFBE0B' : '#06FFA5', fontFamily: "'Press Start 2P', cursive", fontSize: '0.5rem' }}>{stab}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ),
  },

  // SLIDE 32 — Future Horizons
  {
    id: 32,
    content: (
      <div className="flex flex-col items-center w-full max-w-4xl mx-auto gap-4">
        <SlideTitle color="#8338EC">FUTURE HORIZONS</SlideTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          <Panel title="Z-Transforms — Discrete Laplace" color="#8338EC">
            The Z-transform is the discrete-time equivalent of the Laplace transform. As markets move to fully digital microstructures, Z-transforms become the natural signal processing framework.
            <MathBlock color="#8338EC">{'Z{f[n]} = Σ f[n] · z^(−n)'}</MathBlock>
          </Panel>
          <Panel title="Quantum Signal Processing" color="#3A86FF">
            Quantum Fourier Transform (QFT) runs in O(log² N) vs classical O(N log N). When quantum hardware matures, QFT-based market analysis will offer exponential speed advantages for <GlowText color="#3A86FF">multi-dimensional correlation analysis</GlowText>.
          </Panel>
          <Panel title="Neural Laplace Networks" color="#06FFA5">
            Neural networks trained to approximate Laplace transform pairs directly from data — enabling <GlowText color="#06FFA5">learned adaptive filters</GlowText> that evolve with non-stationary market microstructure without manual re-tuning.
          </Panel>
          <Panel title="Real-Time Pole Radar" color="#FFBE0B">
            Live complex-plane dashboards monitoring pole migration across thousands of instruments simultaneously — the <GlowText color="#FFBE0B">market stability radar</GlowText> of the future exchange ecosystem.
          </Panel>
        </div>
      </div>
    ),
  },

  // SLIDE 33 — Conclusion & Credits
  {
    id: 33,
    content: (
      <div className="flex flex-col items-center w-full max-w-3xl mx-auto gap-5 text-center">
        <div className="shlok-box w-full p-6" style={{ background: 'rgba(0,0,0,0.7)', border: '2px solid #FFBE0B', boxShadow: '0 0 20px rgba(255,190,11,0.3)' }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', color: '#FFBE0B', lineHeight: 2, textShadow: '0 0 8px #FFBE0B' }}>
            "यथा शिखा मयूराणां नागानां मणयो यथा ।<br />
            तद्वद्वेदाङ्गशास्त्राणां गणितं मूर्धनि स्थितम् ॥"
          </div>
          <div style={{ marginTop: 20, fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.9rem', lineHeight: 1.7 }}>
            "As are the crests on the heads of peacocks, as are the jewels on the heads of snakes,<br />
            so is <GlowText color="#FFBE0B">mathematics</GlowText> at the top of all sciences."
          </div>
        </div>

        <SlideTitle color="#06FFA5" size="1.8rem">SESSION_COMPLETE</SlideTitle>

        <Panel title="Conclusion" color="#3A86FF" className="w-full">
          Engineering mathematics is not theoretical. The tools from Semester IV — Laplace, Fourier, Complex Analysis — allow for <GlowText color="#FFBE0B">microsecond precision</GlowText> in live trading systems. Every formula we studied maps to a real system running in production right now.
        </Panel>

        <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '0.55rem', color: '#8338EC', letterSpacing: '3px', lineHeight: 2 }}>
          AN EXPERIENCE HANDCRAFTED BY<br />
          <span style={{ color: '#06FFA5' }}>SRISHTI JAIN · PRIYANSH SAXENA · BRIA JAIN · DIKSHA RATHI · TANAY TRIVEDI</span>
        </div>

        <div className="flex gap-2 mt-2">
          {COLORS.map((c, i) => <TetrisBlock key={i} color={c} size={16} animated delay={i * 0.3} />)}
        </div>
      </div>
    ),
  },
];

// ============================================================
// SLIDE VIEW COMPONENT
// ============================================================
const SlideView: React.FC<SlideViewProps> = ({ onClose, playSound, bgmMuted = true, onToggleMute }) => {
  const [index, setIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [colorIndex, setColorIndex] = useState(0);
  const [headerVisible, setHeaderVisible] = useState(true);
  const headerTimerRef = useRef<number | null>(null);

  const goToSlide = useCallback((i: number) => {
    setTransitioning(true);
    playSound(600);
    setTimeout(() => { setIndex(i); setTransitioning(false); }, 250);
  }, [playSound]);

  const SLIDES = React.useMemo(() => buildSlides(goToSlide), [goToSlide]);
  const TOTAL = SLIDES.length;

  useEffect(() => {
    const t = setInterval(() => setColorIndex(c => (c + 1) % COLORS.length), 300);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') navigate(1);
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index]);

  const navigate = (dir: number) => {
    if (transitioning) return;
    const next = Math.max(0, Math.min(TOTAL - 1, index + dir));
    if (next === index) return;
    goToSlide(next);
    playSound(dir > 0 ? 600 : 500);
  };

  // Auto-hide header after 2.5 seconds of no mouse movement at top
  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.clientY < 100) {
      setHeaderVisible(true);
      if (headerTimerRef.current) clearTimeout(headerTimerRef.current);
      headerTimerRef.current = window.setTimeout(() => setHeaderVisible(false), 2500);
    }
  };

  const progressPercent = ((index + 1) / TOTAL) * 100;
  const current = SLIDES[index];

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: 'linear-gradient(135deg, #0F0F23 0%, #1a0b2e 60%, #16003b 100%)', zIndex: 50 }}
      onMouseMove={handleMouseMove}
    >
      <div className="arcade-grid" />
      <div className="crt-overlay" />
      <div className="scanline" />

      <div style={{ position: 'absolute', left: '-2%', top: '50%', transform: 'translateY(-50%)', fontSize: '14rem', color: 'rgba(131,56,236,0.04)', fontFamily: "'JetBrains Mono', monospace", pointerEvents: 'none' }}>∫</div>
      <div style={{ position: 'absolute', right: '-2%', top: '50%', transform: 'translateY(-50%)', fontSize: '14rem', color: 'rgba(6,255,165,0.03)', fontFamily: "'JetBrains Mono', monospace", pointerEvents: 'none' }}>∑</div>

      {/* AUTO-HIDE HEADER — only shows on hover near top */}
      <div
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
          opacity: headerVisible ? 1 : 0,
          pointerEvents: headerVisible ? 'all' : 'none',
          transition: 'opacity 0.4s ease',
        }}
      >
        <div className="flex items-center justify-between px-6 py-3" style={{ borderBottom: '3px solid #8338EC', background: 'rgba(0,0,0,0.85)', boxShadow: '0 4px 20px rgba(131,56,236,0.4)' }}>
          <button onClick={() => { playSound(400); onClose(); }} className="pixel-btn flex items-center gap-2 px-3 py-2 text-xs" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FF006E', background: '#000', border: '2px solid #FF006E', boxShadow: '0 0 10px rgba(255,0,110,0.4)', fontSize: '0.5rem' }}>
            <Power size={12} /> EXIT
          </button>

          <div className="text-center">
            <div style={{ fontFamily: "'Press Start 2P', cursive", color: COLORS[colorIndex], fontSize: '0.7rem', textShadow: `0 0 8px ${COLORS[colorIndex]}`, letterSpacing: '2px' }}>
              LAPLACE ARCADE // LEARNING ENGINE
            </div>
            <div className="mt-1" style={{ fontFamily: "'JetBrains Mono', monospace", color: '#8b8baa', fontSize: '0.65rem' }}>
              LAPLACE TRANSFORMS &amp; THE CALCULUS OF HIGH FREQUENCY TRADE
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* BGM toggle — bottom left in slides to avoid overlap with slide number top right */}
            {onToggleMute && (
              <button onClick={onToggleMute} style={{ background: 'rgba(0,0,0,0.8)', border: `2px solid ${bgmMuted ? '#444' : '#06FFA5'}`, color: bgmMuted ? '#555' : '#06FFA5', padding: '6px 9px', fontFamily: "'Press Start 2P', cursive", fontSize: '0.45rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                {bgmMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                BGM
              </button>
            )}
            <div className="text-right" style={{ fontFamily: "'Press Start 2P', cursive", color: '#FFBE0B', fontSize: '0.6rem' }}>
              <div>SLIDE</div>
              <div style={{ fontSize: '1.1rem', color: '#fff' }}>{String(index + 1).padStart(2, '0')}</div>
              <div style={{ color: '#555', fontSize: '0.5rem' }}>/ {String(TOTAL).padStart(2, '0')}</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 3, background: 'rgba(131,56,236,0.2)' }}>
          <div style={{ height: '100%', width: `${progressPercent}%`, background: `linear-gradient(90deg, #8338EC, ${COLORS[colorIndex]})`, boxShadow: `0 0 8px ${COLORS[colorIndex]}`, transition: 'width 0.3s ease' }} />
        </div>
      </div>

      {/* Slide content */}
      <div
        className="flex-1 flex items-center justify-center px-6 py-4 relative z-5 overflow-y-auto"
        style={{ paddingTop: 20, paddingBottom: 20, opacity: transitioning ? 0 : 1, transform: transitioning ? 'scale(0.97)' : 'scale(1)', transition: 'opacity 0.25s ease, transform 0.25s ease' }}
      >
        {current.content}
      </div>

      {/* LEFT NAV BUTTON — leftmost edge */}
      <button
        onClick={() => navigate(-1)}
        disabled={index === 0}
        style={{
          position: 'fixed',
          left: 8,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          width: 48,
          height: 72,
          background: index === 0 ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.8)',
          border: `2px solid ${index === 0 ? '#222' : '#8338EC'}`,
          boxShadow: index === 0 ? 'none' : '0 0 15px rgba(131,56,236,0.6)',
          color: index === 0 ? '#333' : '#8338EC',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: index === 0 ? 'default' : 'pointer',
          opacity: index === 0 ? 0.3 : 1,
          borderRadius: 4,
        }}
      >
        <ChevronLeft size={22} />
      </button>

      {/* RIGHT NAV BUTTON — rightmost edge */}
      <button
        onClick={() => navigate(1)}
        disabled={index === TOTAL - 1}
        style={{
          position: 'fixed',
          right: 8,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          width: 48,
          height: 72,
          background: index === TOTAL - 1 ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.8)',
          border: `2px solid ${index === TOTAL - 1 ? '#222' : '#06FFA5'}`,
          boxShadow: index === TOTAL - 1 ? 'none' : '0 0 15px rgba(6,255,165,0.6)',
          color: index === TOTAL - 1 ? '#333' : '#06FFA5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: index === TOTAL - 1 ? 'default' : 'pointer',
          opacity: index === TOTAL - 1 ? 0.3 : 1,
          borderRadius: 4,
        }}
      >
        <ChevronRight size={22} />
      </button>

      {/* Slide dots — bottom center (no bottom bar, just minimal dots) */}
      <div style={{ position: 'fixed', bottom: 14, left: '50%', transform: 'translateX(-50%)', zIndex: 20, display: 'flex', gap: 3, alignItems: 'center' }}>
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goToSlide(i)}
            style={{
              width: i === index ? 14 : 5,
              height: 5,
              background: i === index ? COLORS[colorIndex] : i < index ? '#8338EC' : '#2a2a4a',
              boxShadow: i === index ? `0 0 5px ${COLORS[colorIndex]}` : 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
              borderRadius: 2,
              padding: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default SlideView;