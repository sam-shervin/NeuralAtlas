import { activations, softmax } from '../src/lib/math';

describe('softmax', () => {
  it('sums to one', () => {
    const p = softmax([1, 2, 3, -1]);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });

  it('sharpens as temperature drops', () => {
    const hot = softmax([1, 2], 5);
    const cold = softmax([1, 2], 0.2);
    expect(cold[1]).toBeGreaterThan(hot[1]);
    expect(cold[1]).toBeGreaterThan(0.99);
  });
});

describe('activation derivatives', () => {
  it.each(Object.keys(activations) as (keyof typeof activations)[])(
    '%s df matches a finite difference',
    name => {
      const { f, df } = activations[name];
      for (const x of [-2.3, -0.7, 0.4, 1.9]) {
        const numeric = (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
        expect(df(x)).toBeCloseTo(numeric, 3);
      }
    },
  );

  it('sigmoid slope peaks at 0.25', () => {
    expect(activations.sigmoid.df(0)).toBeCloseTo(0.25, 10);
  });
});
