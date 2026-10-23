import { gaussian, mulberry32 } from './math';

export type Sample = { x: number; y: number; label: 0 | 1 };
export type DatasetName = 'xor' | 'circle' | 'moons' | 'spiral' | 'linear';

/** 2-D toy datasets in the unit square [-1, 1]². */
export function makeDataset(name: DatasetName, n = 120, seed = 3): Sample[] {
  const rand = mulberry32(seed);
  const noise = (s: number) => gaussian(rand) * s;
  const out: Sample[] = [];
  for (let i = 0; i < n; i++) {
    const half = i % 2;
    switch (name) {
      case 'linear': {
        const cx = half ? 0.45 : -0.45;
        const cy = half ? -0.3 : 0.3;
        out.push({
          x: cx + noise(0.22),
          y: cy + noise(0.22),
          label: half as 0 | 1,
        });
        break;
      }
      case 'xor': {
        const sx = rand() < 0.5 ? -1 : 1;
        const sy = rand() < 0.5 ? -1 : 1;
        out.push({
          x: sx * 0.5 + noise(0.16),
          y: sy * 0.5 + noise(0.16),
          label: sx * sy > 0 ? 1 : 0,
        });
        break;
      }
      case 'circle': {
        const a = rand() * Math.PI * 2;
        const r = half ? rand() * 0.38 : 0.62 + rand() * 0.3;
        out.push({
          x: Math.cos(a) * r,
          y: Math.sin(a) * r,
          label: half as 0 | 1,
        });
        break;
      }
      case 'moons': {
        const t = rand() * Math.PI;
        const x = half ? 1 - Math.cos(t) : Math.cos(t);
        const y = half ? 0.5 - Math.sin(t) : Math.sin(t);
        out.push({
          x: (x - 0.5) * 0.85 + noise(0.07),
          y: (y - 0.25) * 0.85 + noise(0.07),
          label: half as 0 | 1,
        });
        break;
      }
      case 'spiral': {
        const t = (i / n) * 2 + 0.15;
        const a = t * 2.6 + (half ? Math.PI : 0);
        const r = t * 0.42;
        out.push({
          x: Math.cos(a) * r + noise(0.035),
          y: Math.sin(a) * r + noise(0.035),
          label: half as 0 | 1,
        });
        break;
      }
    }
  }
  return out;
}

/**
 * A tiny fully-connected network: tanh hidden layers, sigmoid output,
 * binary cross-entropy loss, full-batch gradient descent. Small enough to
 * train live at 60fps on a phone.
 */
export class MLP {
  readonly sizes: number[];
  W: number[][][]; // W[l][j][i]: layer l, output unit j, input unit i
  b: number[][];

  constructor(sizes: number[], seed = 1) {
    this.sizes = sizes;
    const rand = mulberry32(seed);
    this.W = [];
    this.b = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      const fanIn = sizes[l];
      const scale = Math.sqrt(1 / fanIn);
      this.W.push(
        Array.from({ length: sizes[l + 1] }, () =>
          Array.from({ length: fanIn }, () => gaussian(rand) * scale),
        ),
      );
      this.b.push(Array.from({ length: sizes[l + 1] }, () => 0));
    }
  }

  /** Returns every layer's activations; the last layer is the output. */
  forward(input: number[]): number[][] {
    const acts: number[][] = [input];
    let a = input;
    const L = this.W.length;
    for (let l = 0; l < L; l++) {
      const W = this.W[l];
      const b = this.b[l];
      const next = new Array<number>(W.length);
      for (let j = 0; j < W.length; j++) {
        let z = b[j];
        const row = W[j];
        for (let i = 0; i < row.length; i++) {
          z += row[i] * a[i];
        }
        next[j] = l === L - 1 ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
      }
      acts.push(next);
      a = next;
    }
    return acts;
  }

  predict(x: number, y: number) {
    const acts = this.forward([x, y]);
    return acts[acts.length - 1][0];
  }

  /** One full-batch gradient step. Returns the mean loss before the step. */
  step(data: Sample[], lr: number) {
    const L = this.W.length;
    const gW = this.W.map(layer => layer.map(row => row.map(() => 0)));
    const gb = this.b.map(layer => layer.map(() => 0));
    let loss = 0;

    for (const s of data) {
      const acts = this.forward([s.x, s.y]);
      const out = acts[L][0];
      const p = Math.min(1 - 1e-7, Math.max(1e-7, out));
      loss += -(s.label * Math.log(p) + (1 - s.label) * Math.log(1 - p));

      // Sigmoid + BCE gives a clean output delta.
      let delta = [out - s.label];
      for (let l = L - 1; l >= 0; l--) {
        const aPrev = acts[l];
        for (let j = 0; j < delta.length; j++) {
          gb[l][j] += delta[j];
          for (let i = 0; i < aPrev.length; i++) {
            gW[l][j][i] += delta[j] * aPrev[i];
          }
        }
        if (l > 0) {
          const prevDelta = new Array<number>(aPrev.length).fill(0);
          for (let i = 0; i < aPrev.length; i++) {
            let sum = 0;
            for (let j = 0; j < delta.length; j++) {
              sum += this.W[l][j][i] * delta[j];
            }
            prevDelta[i] = sum * (1 - aPrev[i] * aPrev[i]);
          }
          delta = prevDelta;
        }
      }
    }

    const n = data.length;
    for (let l = 0; l < L; l++) {
      for (let j = 0; j < this.W[l].length; j++) {
        this.b[l][j] -= (lr * gb[l][j]) / n;
        for (let i = 0; i < this.W[l][j].length; i++) {
          this.W[l][j][i] -= (lr * gW[l][j][i]) / n;
        }
      }
    }
    return loss / n;
  }

  accuracy(data: Sample[]) {
    let ok = 0;
    for (const s of data) {
      if ((this.predict(s.x, s.y) > 0.5 ? 1 : 0) === s.label) {
        ok++;
      }
    }
    return ok / data.length;
  }
}
