import React, { useState, useEffect } from 'react';
import TetrisBlock from './TetrisBlock';

const COLORS = ['#FF006E', '#8338EC', '#3A86FF', '#06FFA5', '#FFBE0B'];

const AnimatedTitle: React.FC = () => {
  const [colorIndex, setColorIndex] = useState(0);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const colorInterval = setInterval(() => {
      setColorIndex(prev => (prev + 1) % COLORS.length);
    }, 200);
    const glitchInterval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 200);
    }, 4000);
    return () => {
      clearInterval(colorInterval);
      clearInterval(glitchInterval);
    };
  }, []);

  const c = COLORS[colorIndex];
  const c2 = COLORS[(colorIndex + 1) % COLORS.length];
  const c3 = COLORS[(colorIndex + 2) % COLORS.length];

  return (
    <div className="relative select-none mb-10">
      {/* Main title */}
      <div
        className={`text-5xl md:text-7xl font-black text-center leading-tight ${glitch ? 'animate-glitch' : ''}`}
        style={{
          fontFamily: "'Press Start 2P', cursive",
          color: c,
          textShadow: `4px 4px 0 #000, -2px -2px 0 ${c2}, 0 0 40px ${c}, 0 0 80px ${c3}`,
          letterSpacing: '0.08em',
          lineHeight: 1.25,
        }}
      >
        LAPLACE
        <br />
        ARCADE
      </div>

      {/* Subtitle */}
      <div
        className="text-center mt-4 text-xs tracking-widest"
        style={{
          fontFamily: "'Press Start 2P', cursive",
          color: '#FFBE0B',
          textShadow: '2px 2px 0 #000, 0 0 10px #FFBE0B',
        }}
      >
        LAPLACE TRANSFORMS & THE CALCULUS OF HIGH FREQUENCY TRADE
      </div>

      {/* Floating Tetris blocks */}
      <div className="absolute inset-0 pointer-events-none overflow-visible">
        {COLORS.map((color, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${i * 18 + 5}%`,
              top: `${(i % 3) * 30}%`,
              animation: `float ${3 + i * 0.4}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          >
            <TetrisBlock color={color} size={14 + (i % 3) * 4} />
          </div>
        ))}
        {/* Extra small blocks */}
        {[...Array(4)].map((_, i) => (
          <div
            key={`s-${i}`}
            className="absolute"
            style={{
              right: `${i * 15 + 5}%`,
              top: `${20 + i * 20}%`,
              animation: `float ${2.5 + i * 0.6}s ease-in-out infinite`,
              animationDelay: `${i * 0.7 + 0.3}s`,
            }}
          >
            <TetrisBlock color={COLORS[(i + 2) % COLORS.length]} size={10} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnimatedTitle;
