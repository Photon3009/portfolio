// Shape of a growing colony, in a 0..1 box (the petri dish). Pure math, no DOM.
//
// A colony is one main body (a circle whose radius is bent by a few slow harmonics plus fine fringe)
// and a handful of satellite colonies that appear as it grows and merge into it.

const TAU = Math.PI * 2;

/** Deterministic PRNG (mulberry32): the same project always grows the same colony. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable numeric seed from a project name. */
export function seedOf(name: string) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return h >>> 0;
}

interface Wave {
  k: number;
  a: number;
  ph: number;
  w: number;
}
interface Satellite {
  x: number;
  y: number;
  scale: number;
  onset: number;
  ph: number;
}
export interface Shape {
  cx: number;
  cy: number;
  body: Wave[];
  fringe: Wave[];
  sats: Satellite[];
  t0: number;
}

export function makeShape(seed: number): Shape {
  const r = rng(seed);
  const body = [2, 3, 4, 5, 7].map((k) => ({
    k,
    a: (0.04 + r() * 0.06) / Math.pow(k, 0.5),
    ph: r() * TAU,
    w: (r() - 0.5) * 0.7,
  }));
  const fringe = [13, 19, 31].map((k) => ({ k, a: 0.005 + r() * 0.007, ph: r() * TAU, w: (r() - 0.5) * 1.2 }));
  const sats: Satellite[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = r() * TAU;
    const dist = 0.2 + r() * 0.2;
    sats.push({
      x: 0.5 + Math.cos(ang) * dist,
      y: 0.5 + Math.sin(ang) * dist,
      scale: 0.45 + r() * 0.9,
      onset: 0.06 + r() * 0.34,
      ph: r() * TAU,
    });
  }
  return { cx: 0.5 + (r() - 0.5) * 0.1, cy: 0.5 + (r() - 0.5) * 0.1, body, fringe, sats, t0: r() * 100 };
}

const f = (n: number) => n.toFixed(4);

/**
 * SVG path data for the colony.
 * g: growth 0..1 · t: seconds of "life" (drives the undulation)
 * pull: 0..1 how hard it reaches toward `theta` (radians, 0 = right, y down).
 */
export function colonyPath(s: Shape, g: number, t: number, pull: number, theta: number) {
  const N = 120;
  const R = 0.05 + 0.72 * g;
  let d = "";
  for (let i = 0; i < N; i++) {
    const th = (i / N) * TAU;
    let k = 1;
    for (const h of s.body) k += h.a * Math.sin(h.k * th + h.ph + t * h.w);
    for (const h of s.fringe) k += h.a * Math.sin(h.k * th + h.ph + t * h.w);
    const c = Math.cos(th - theta);
    const reach = c > 0 ? 0.34 * c * c * c : 0.1 * c; // bulge toward the cursor, recede on the far side
    const rad = R * (k + pull * reach);
    d += `${i ? "L" : "M"}${f(s.cx + rad * Math.cos(th))} ${f(s.cy + rad * Math.sin(th))}`;
  }
  d += "Z";
  for (const p of s.sats) {
    const grow = Math.min(1, Math.max(0, (g - p.onset) / 0.3));
    if (grow <= 0) continue;
    const rs = 0.075 * p.scale * grow;
    const M = 18;
    for (let i = 0; i < M; i++) {
      const th = (i / M) * TAU;
      const rr = rs * (1 + 0.09 * Math.sin(3 * th + p.ph + t * 0.6) + 0.05 * Math.sin(5 * th - p.ph));
      d += `${i ? "L" : "M"}${f(p.x + rr * Math.cos(th))} ${f(p.y + rr * Math.sin(th))}`;
    }
    d += "Z";
  }
  return d;
}
