// Rozpoznawanie machania na pożegnanie: dłoń nad barkami, która kilka razy
// wyraźnie zmienia kierunek ruchu w poziomie.

export class WaveDetector {
  constructor(cfg) {
    this.cfg = cfg;
    this.reset();
  }

  reset() {
    this.samples = { left: [], right: [] };
    this.waved = false;
  }

  update(body, now) {
    if (!body || this.waved) return;
    for (const palm of body.palms) {
      const list = this.samples[palm.side];
      if (palm.y < body.center.y) list.push({ t: now, x: palm.x });
      while (list.length && now - list[0].t > this.cfg.windowMs) list.shift();
      if (countSwings(list, this.cfg.amplitude * body.torso) >= this.cfg.minSwings) this.waved = true;
    }
  }
}

// Ile razy ręka zawróciła, przesunąwszy się wcześniej o co najmniej minMove.
function countSwings(list, minMove) {
  if (!list.length) return 0;
  let swings = 0;
  let dir = 0;
  let extreme = list[0].x;
  for (const { x } of list) {
    if (dir === 0) {
      if (Math.abs(x - extreme) > minMove) {
        dir = Math.sign(x - extreme);
        extreme = x;
      }
    } else if ((x - extreme) * dir > 0) {
      extreme = x; // ręka dalej jedzie w tę samą stronę
    } else if (Math.abs(x - extreme) > minMove) {
      swings++;
      dir = -dir;
      extreme = x;
    }
  }
  return swings;
}
