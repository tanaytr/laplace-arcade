// Laplace Transform Engine
// Maps common time-domain functions to their s-domain counterparts

export interface LaplacePair {
  formula: string;
  latex: string;
  plotData: { t: string; ft: number; }[];
  poles: { re: number; im: number; label: string }[];
  stability: 'STABLE' | 'UNSTABLE' | 'MARGINALLY_STABLE';
  domain: string;
  description: string;
}

const generateTimeDomain = (funcStr: string): { t: string; ft: number }[] => {
  const N = 40;
  return Array.from({ length: N }, (_, i) => {
    const t = i * 0.15;
    let ft = 0;
    switch (funcStr) {
      case '1':
        ft = t >= 0 ? 1 : 0;
        break;
      case 't':
        ft = t;
        break;
      case 't^2':
        ft = t * t;
        break;
      case 'exp(at)':
        ft = Math.exp(-t); // a = -1 for stability demo
        break;
      case 'exp(-at)':
        ft = Math.exp(-t);
        break;
      case 'sin(at)':
        ft = Math.sin(2 * t) * Math.exp(-0.1 * t);
        break;
      case 'cos(at)':
        ft = Math.cos(2 * t) * Math.exp(-0.1 * t);
        break;
      case 'delta':
        ft = i === 0 ? 5 : 0;
        break;
      case 'step':
        ft = t >= 0.5 ? 1 : 0;
        break;
      case 't*exp(at)':
        ft = t * Math.exp(-t);
        break;
      default:
        ft = Math.exp(-t) * Math.sin(2 * t);
    }
    return { t: t.toFixed(2), ft: parseFloat(ft.toFixed(4)) };
  });
};

const pairs: Record<string, Omit<LaplacePair, 'plotData'>> = {
  '1': {
    formula: '1/s',
    latex: '\\mathcal{L}\\{1\\} = \\dfrac{1}{s}',
    poles: [{ re: 0, im: 0, label: 'Pole @ s=0' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Unit impulse. The simplest Laplace pair — a DC signal in frequency domain.'
  },
  't': {
    formula: '1/s²',
    latex: '\\mathcal{L}\\{t\\} = \\dfrac{1}{s^2}',
    poles: [{ re: 0, im: 0, label: 'Double pole @ s=0' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Ramp function. Double pole at origin — market trending linearly.'
  },
  't^2': {
    formula: '2/s³',
    latex: '\\mathcal{L}\\{t^2\\} = \\dfrac{2}{s^3}',
    poles: [{ re: 0, im: 0, label: 'Triple pole @ s=0' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Parabolic growth. Triple pole at origin — accelerating signal.'
  },
  'exp(at)': {
    formula: '1/(s-a)',
    latex: '\\mathcal{L}\\{e^{at}\\} = \\dfrac{1}{s-a}',
    poles: [{ re: 1, im: 0, label: 'Pole @ s=a' }],
    stability: 'UNSTABLE',
    domain: 'Re(s) > a',
    description: 'Exponential growth. In HFT: runaway price discovery before a flash crash.'
  },
  'exp(-at)': {
    formula: '1/(s+a)',
    latex: '\\mathcal{L}\\{e^{-at}\\} = \\dfrac{1}{s+a}',
    poles: [{ re: -1, im: 0, label: 'Pole @ s=-a' }],
    stability: 'STABLE',
    domain: 'Re(s) > -a',
    description: 'Exponential decay. The iceberg order liquidity absorption model.'
  },
  'sin(at)': {
    formula: 'a/(s²+a²)',
    latex: '\\mathcal{L}\\{\\sin(at)\\} = \\dfrac{a}{s^2+a^2}',
    poles: [{ re: 0, im: 2, label: 'Pole @ +ja' }, { re: 0, im: -2, label: 'Pole @ -ja' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Sinusoidal oscillation. Market microstructure cycles — buy/sell pressure waves.'
  },
  'cos(at)': {
    formula: 's/(s²+a²)',
    latex: '\\mathcal{L}\\{\\cos(at)\\} = \\dfrac{s}{s^2+a^2}',
    poles: [{ re: 0, im: 2, label: 'Pole @ +ja' }, { re: 0, im: -2, label: 'Pole @ -ja' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Cosine oscillation. Phase-shifted market oscillation — leading indicator signal.'
  },
  'delta': {
    formula: '1',
    latex: '\\mathcal{L}\\{\\delta(t)\\} = 1',
    poles: [],
    stability: 'STABLE',
    domain: 'All s',
    description: 'Dirac delta — the impulse! In HFT: a whale order hitting the book at microsecond scale.'
  },
  'step': {
    formula: '1/s',
    latex: '\\mathcal{L}\\{u(t)\\} = \\dfrac{1}{s}',
    poles: [{ re: 0, im: 0, label: 'Pole @ s=0' }],
    stability: 'MARGINALLY_STABLE',
    domain: 'Re(s) > 0',
    description: 'Unit step — permanent regime change. Market circuit breaker trigger or news spike.'
  },
  't*exp(at)': {
    formula: '1/(s-a)²',
    latex: '\\mathcal{L}\\{te^{at}\\} = \\dfrac{1}{(s-a)^2}',
    poles: [{ re: -1, im: 0, label: 'Double pole @ s=a' }],
    stability: 'STABLE',
    domain: 'Re(s) > a',
    description: 'Damped ramp. Order book recovery after a large impact: decaying slope toward equilibrium.'
  },
};

export const solveLaplace = (funcStr: string): LaplacePair => {
  const pair = pairs[funcStr] || pairs['sin(at)'];
  return {
    ...pair,
    plotData: generateTimeDomain(funcStr),
  };
};

export const ALL_FUNCTIONS = Object.keys(pairs);

export const getFunctionLabel = (key: string): string => {
  const labels: Record<string, string> = {
    '1': '1  — Unit Impulse',
    't': 't  — Ramp',
    't^2': 't²  — Parabola',
    'exp(at)': 'eᵃᵗ  — Exp Growth',
    'exp(-at)': 'e⁻ᵃᵗ  — Exp Decay',
    'sin(at)': 'sin(at)  — Sine Wave',
    'cos(at)': 'cos(at)  — Cosine Wave',
    'delta': 'δ(t)  — Dirac Delta',
    'step': 'u(t)  — Unit Step',
    't*exp(at)': 'te^at  — Damped Ramp',
  };
  return labels[key] || key;
};
