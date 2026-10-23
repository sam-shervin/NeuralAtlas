/* eslint-disable no-bitwise */
/** Deterministic PRNG so simulations are reproducible between runs. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* eslint-enable no-bitwise */

/** Standard normal sample (Box–Muller). */
export function gaussian(rand: () => number) {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function softmax(xs: number[], temperature = 1) {
  const t = Math.max(1e-3, temperature);
  const m = Math.max(...xs);
  const ex = xs.map(x => Math.exp((x - m) / t));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map(e => e / s);
}

export type ActivationName = 'relu' | 'sigmoid' | 'tanh' | 'leaky' | 'gelu';

export const activations: Record<
  ActivationName,
  {
    label: string;
    f: (x: number) => number;
    df: (x: number) => number;
    formula: string;
  }
> = {
  relu: {
    label: 'ReLU',
    f: x => Math.max(0, x),
    df: x => (x > 0 ? 1 : 0),
    formula: 'f(x) = max(0, x)',
  },
  sigmoid: {
    label: 'Sigmoid',
    f: x => 1 / (1 + Math.exp(-x)),
    df: x => {
      const s = 1 / (1 + Math.exp(-x));
      return s * (1 - s);
    },
    formula: 'σ(x) = 1 / (1 + e⁻ˣ)',
  },
  tanh: {
    label: 'Tanh',
    f: x => Math.tanh(x),
    df: x => 1 - Math.tanh(x) ** 2,
    formula: 'tanh(x) = (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ)',
  },
  leaky: {
    label: 'Leaky',
    f: x => (x > 0 ? x : 0.1 * x),
    df: x => (x > 0 ? 1 : 0.1),
    formula: 'f(x) = max(0.1x, x)',
  },
  gelu: {
    label: 'GELU',
    f: x =>
      0.5 *
      x *
      (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))),
    df: x => {
      const k = Math.sqrt(2 / Math.PI);
      const u = k * (x + 0.044715 * x ** 3);
      const t = Math.tanh(u);
      return (
        0.5 * (1 + t) + 0.5 * x * (1 - t * t) * k * (1 + 3 * 0.044715 * x * x)
      );
    },
    formula: 'GELU(x) = x · Φ(x)',
  },
};

export const sigmoid = activations.sigmoid.f;
