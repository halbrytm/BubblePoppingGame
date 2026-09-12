// Strefa zasięgu rąk dziecka – tędy prowadzimy tory baniek.
// Liczona względem ciała gracza (jak wysoko sięgnie, jak nisko kucnie), płynnie
// podąża za dzieckiem. Zanim gra kogokolwiek zobaczy – stała strefa z config.js.
//
// Bańki nigdy nie lecą prosto na dziecko: tor mija środek jego ciała o co najmniej
// minOffset długości tułowia, a najdalej o stepSide – wtedy trzeba się wyciągnąć
// albo zrobić kilka kroków. Częściej w stronę, gdzie dziecko ma więcej miejsca.
// Pasma wysokości: high (nad głową), mid (tułów), low (przy podłodze).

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
      cx: body.center.x,
      torso: t,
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
      cx: f.centerX * W,
      torso: f.torso * H,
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
    const span = this.cfg.reach.stepSide * z.torso;
    return {
      cx: z.cx,
      torso: z.torso,
      left: clampX(z.cx - span),
      right: clampX(z.cx + span),
      high: range(z.high),
      mid: range(z.mid),
      low: range(z.low),
    };
  }

  // Losowy punkt, przez który poleci bańka; pasmo losowane wg bandWeights (albo podane).
  pickPoint(band = weightedPick(this.cfg.bandWeights)) {
    const z = this.current();
    const r = this.cfg.reach;
    const [y0, y1] = z[band];
    // Strona, w którą dziecko ma więcej miejsca (od środka ciała do dalszej krawędzi ekranu).
    const roomy = z.cx <= this.W / 2 ? 1 : -1;
    const side = Math.random() < r.awaySideChance ? roomy : -roomy;
    const offset = Phaser.Math.FloatBetween(r.minOffset, r.stepSide) * z.torso;
    const margin = 0.06 * this.W;
    let x = Phaser.Math.Clamp(z.cx + side * offset, margin, this.W - margin);
    // Gdyby krawędź ekranu przycięła tor za blisko dziecka – na drugą stronę.
    if (Math.abs(x - z.cx) < r.minOffset * z.torso * 0.9) {
      x = Phaser.Math.Clamp(z.cx - side * offset, margin, this.W - margin);
    }
    return { x, y: Phaser.Math.FloatBetween(y0, y1), band };
  }
}

function blend(a, b, k) {
  const mix = (x, y) => x + (y - x) * k;
  const mixRange = (x, y) => [mix(x[0], y[0]), mix(x[1], y[1])];
  return {
    cx: mix(a.cx, b.cx),
    torso: mix(a.torso, b.torso),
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
