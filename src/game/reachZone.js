// Strefa zasięgu rąk dziecka – tędy prowadzimy tory baniek.
// Liczona względem ciała gracza (jak wysoko sięgnie, jak nisko kucnie), płynnie
// podąża za dzieckiem. Zanim gra kogokolwiek zobaczy – stała strefa z config.js.
// Pasma: high (nad głową), mid (tułów), low (przy podłodze).

export class ReachZone {
  constructor(config, width, height) {
    this.cfg = config.field;
    this.W = width;
    this.H = height;
    this.zone = null;
  }

  update(body) {
    if (!body) return;
    const t = body.torso;
    const r = this.cfg.reach;
    const target = {
      left: body.center.x - r.side * t,
      right: body.center.x + r.side * t,
      high: [body.headY - r.highTop * t, body.headY - r.highBottom * t],
      mid: [body.center.y, body.hipY],
      low: [body.hipY + r.lowTop * t, body.hipY + r.lowBottom * t],
    };
    this.zone = this.zone ? blend(this.zone, target, r.smoothing) : target;
  }

  // Aktualna strefa w pikselach, przycięta do ekranu.
  current() {
    const { W, H } = this;
    const f = this.cfg.fallbackZone;
    const z = this.zone ?? {
      left: f.left * W,
      right: f.right * W,
      high: f.high.map((v) => v * H),
      mid: f.mid.map((v) => v * H),
      low: f.low.map((v) => v * H),
    };
    const clampX = (v) => Phaser.Math.Clamp(v, 0.08 * W, 0.92 * W);
    const clampY = (v) => Phaser.Math.Clamp(v, 0.06 * H, 0.94 * H);
    const range = ([a, b]) => {
      const lo = clampY(Math.min(a, b));
      return [lo, Math.max(clampY(Math.max(a, b)), lo + 1)];
    };
    return {
      left: clampX(Math.min(z.left, z.right)),
      right: clampX(Math.max(z.left, z.right)),
      high: range(z.high),
      mid: range(z.mid),
      low: range(z.low),
    };
  }

  // Losowy punkt w strefie; pasmo losowane według bandWeights (albo podane).
  pickPoint(band = weightedPick(this.cfg.bandWeights)) {
    const z = this.current();
    const [y0, y1] = z[band];
    return { x: Phaser.Math.FloatBetween(z.left, z.right), y: Phaser.Math.FloatBetween(y0, y1), band };
  }
}

function blend(a, b, k) {
  const mix = (x, y) => x + (y - x) * k;
  const mixRange = (x, y) => [mix(x[0], y[0]), mix(x[1], y[1])];
  return {
    left: mix(a.left, b.left),
    right: mix(a.right, b.right),
    high: mixRange(a.high, b.high),
    mid: mixRange(a.mid, b.mid),
    low: mixRange(a.low, b.low),
  };
}

function weightedPick(weights) {
  const entries = Object.entries(weights);
  let r = Math.random() * entries.reduce((sum, [, w]) => sum + w, 0);
  for (const [key, w] of entries) {
    r -= w;
    if (r < 0) return key;
  }
  return entries[entries.length - 1][0];
}
