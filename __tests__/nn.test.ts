import { makeDataset, MLP } from '../src/lib/nn';

describe('makeDataset', () => {
  it.each(['linear', 'xor', 'circle', 'moons', 'spiral'] as const)(
    '%s is balanced and inside the unit square',
    name => {
      const data = makeDataset(name, 100, 1);
      expect(data).toHaveLength(100);
      const ones = data.filter(d => d.label === 1).length;
      expect(ones).toBeGreaterThan(30);
      expect(ones).toBeLessThan(70);
      for (const d of data) {
        expect(Math.abs(d.x)).toBeLessThan(1.6);
        expect(Math.abs(d.y)).toBeLessThan(1.6);
      }
    },
  );

  it('is deterministic for a given seed', () => {
    expect(makeDataset('moons', 20, 4)).toEqual(makeDataset('moons', 20, 4));
  });
});

describe('MLP', () => {
  it('produces probabilities', () => {
    const net = new MLP([2, 4, 1], 1);
    const p = net.predict(0.3, -0.2);
    expect(p).toBeGreaterThan(0);
    expect(p).toBeLessThan(1);
  });

  it('learns XOR, which a single perceptron cannot', () => {
    const data = makeDataset('xor', 120, 2);
    const net = new MLP([2, 8, 8, 1], 3);
    const first = net.step(data, 0.6);
    let last = first;
    for (let i = 0; i < 600; i++) {
      last = net.step(data, 0.6);
    }
    expect(last).toBeLessThan(first * 0.5);
    expect(net.accuracy(data)).toBeGreaterThan(0.9);
  });

  it('learns the spiral with 16 hidden units', () => {
    const data = makeDataset('spiral', 140, 9);
    const net = new MLP([2, 16, 16, 1], 4);
    for (let i = 0; i < 3000; i++) {
      net.step(data, 0.6);
    }
    expect(net.accuracy(data)).toBeGreaterThan(0.85);
  });

  it('matches a numerical gradient', () => {
    const data = makeDataset('circle', 16, 5);
    const net = new MLP([2, 3, 1], 7);
    const loss = (m: MLP) =>
      data.reduce((s, d) => {
        const p = Math.min(1 - 1e-7, Math.max(1e-7, m.predict(d.x, d.y)));
        return s - (d.label * Math.log(p) + (1 - d.label) * Math.log(1 - p));
      }, 0) / data.length;

    const eps = 1e-5;
    const w0 = net.W[0][1][0];
    net.W[0][1][0] = w0 + eps;
    const up = loss(net);
    net.W[0][1][0] = w0 - eps;
    const down = loss(net);
    net.W[0][1][0] = w0;
    const numeric = (up - down) / (2 * eps);

    const lr = 1e-3;
    net.step(data, lr);
    const analytic = (w0 - net.W[0][1][0]) / lr;
    expect(analytic).toBeCloseTo(numeric, 4);
  });
});
