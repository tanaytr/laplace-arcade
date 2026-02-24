import React from 'react';

interface Pole {
  re: number;
  im: number;
  label: string;
}

interface PoleZeroPlotProps {
  poles: Pole[];
  stability: 'STABLE' | 'UNSTABLE' | 'MARGINALLY_STABLE';
}

const PoleZeroPlot: React.FC<PoleZeroPlotProps> = ({ poles, stability }) => {
  const W = 280;
  const H = 220;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 60;

  const toSvg = (re: number, im: number) => ({
    x: cx + re * scale,
    y: cy - im * scale,
  });

  const stabilityColor =
    stability === 'STABLE' ? '#06FFA5' :
    stability === 'UNSTABLE' ? '#FF006E' : '#FFBE0B';

  return (
    <div className="relative">
      <div className="text-xs mb-2" style={{ color: stabilityColor, fontFamily: "'Press Start 2P', cursive" }}>
        COMPLEX_PLANE // {stability}
      </div>
      <svg
        width={W}
        height={H}
        style={{
          background: 'rgba(0,0,0,0.7)',
          border: `2px solid ${stabilityColor}`,
          boxShadow: `0 0 15px ${stabilityColor}44`,
        }}
      >
        {/* Grid lines */}
        {[-2,-1,0,1,2].map(v => (
          <g key={v}>
            <line x1={cx + v*scale} y1={0} x2={cx + v*scale} y2={H} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <line x1={0} y1={cy - v*scale} x2={W} y2={cy - v*scale} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </g>
        ))}

        {/* Axes */}
        <line x1={0} y1={cy} x2={W} y2={cy} stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="4,4" />
        <line x1={cx} y1={0} x2={cx} y2={H} stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="4,4" />

        {/* LHP / RHP shading */}
        <rect x={0} y={0} width={cx} height={H} fill="rgba(6,255,165,0.03)" />
        <rect x={cx} y={0} width={cx} height={H} fill="rgba(255,0,110,0.05)" />

        {/* Axis labels */}
        <text x={W - 20} y={cy - 6} fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="'JetBrains Mono', monospace">Re</text>
        <text x={cx + 4} y={12} fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="'JetBrains Mono', monospace">Im</text>
        <text x={4} y={cy - 4} fill="rgba(6,255,165,0.5)" fontSize="8" fontFamily="'JetBrains Mono', monospace">LHP</text>
        <text x={cx + 4} y={cy + 14} fill="rgba(255,0,110,0.5)" fontSize="8" fontFamily="'JetBrains Mono', monospace">RHP</text>

        {/* Poles */}
        {poles.map((pole, i) => {
          const pos = toSvg(pole.re, pole.im);
          const inRHP = pole.re > 0;
          const pColor = inRHP ? '#FF006E' : pole.re === 0 ? '#FFBE0B' : '#06FFA5';
          return (
            <g key={i}>
              {/* Glow */}
              <circle cx={pos.x} cy={pos.y} r={14} fill={pColor} opacity={0.15} />
              {/* X marker for pole */}
              <line x1={pos.x - 8} y1={pos.y - 8} x2={pos.x + 8} y2={pos.y + 8} stroke={pColor} strokeWidth="2.5" />
              <line x1={pos.x + 8} y1={pos.y - 8} x2={pos.x - 8} y2={pos.y + 8} stroke={pColor} strokeWidth="2.5" />
              {/* Label */}
              <text
                x={pos.x + 10}
                y={pos.y - 8}
                fill={pColor}
                fontSize="8"
                fontFamily="'JetBrains Mono', monospace"
              >
                {pole.label}
              </text>
            </g>
          );
        })}

        {poles.length === 0 && (
          <text x={cx - 40} y={cy + 4} fill="#06FFA5" fontSize="9" fontFamily="'JetBrains Mono', monospace">
            NO POLES — ENTIRE PLANE
          </text>
        )}
      </svg>
    </div>
  );
};

export default PoleZeroPlot;
