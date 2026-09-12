// Tryb debug (klawisz D): szkielet, dłonie, hitboxy baniek, strefa zasięgu,
// etap sesji i FPS. Tylko dla rodzica i testów – dziecko go nie widzi, jeśli jest wyłączony.

import { POSE_CONNECTIONS } from '../tracking/poseTracker.js';

const COLORS = {
  player: 0x7cffb2,
  other: 0xb0b4ba,
  palm: { normal: 0xffffff, high: 0xffe066, low: 0x66ccff },
  zone: 0x66ccff,
};

export class DebugOverlay {
  constructor(scene, config) {
    this.config = config;
    this.graphics = scene.add.graphics().setDepth(1000);
    this.text = scene.add
      .text(12, 12, '', {
        fontFamily: 'Menlo, monospace',
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: 'rgba(0,0,0,0.55)',
        padding: { x: 10, y: 8 },
      })
      .setDepth(1001);
    this.setVisible(config.debug.visibleOnStart);
  }

  setVisible(visible) {
    this.visible = visible;
    this.graphics.setVisible(visible);
    this.text.setVisible(visible);
  }

  toggle() {
    this.setVisible(!this.visible);
  }

  draw({ people, playerIds, tracker, gameFps, screenHeight, hitboxes = [], zone = null, info = [] }) {
    if (!this.visible) return;
    const g = this.graphics;
    g.clear();

    if (zone) this.drawZone(g, zone);

    for (const person of people) {
      if (!person.visible) continue;
      const isPlayer = playerIds.includes(person.id);
      this.drawSkeleton(g, person.body, isPlayer ? COLORS.player : COLORS.other, isPlayer ? 1 : 0.5);
      if (isPlayer) this.drawPlayerExtras(g, person.body, screenHeight);
    }

    g.lineStyle(2, 0xffffff, 0.9);
    for (const h of hitboxes) g.strokeCircle(h.x, h.y, h.r);

    const visibleCount = people.filter((p) => p.visible).length;
    this.text.setText([
      `FPS gry: ${Math.round(gameFps)}   Tracking: ${tracker.fps}/s (${tracker.delegate})`,
      `Osoby w kadrze: ${visibleCount}   Gracz: ${playerIds.length ? playerIds.map((id) => '#' + id).join(', ') : 'brak'}`,
      ...info,
      '',
      'Dłoń: biała = zwykle, żółta = wysoko, niebieska = nisko',
      'Niebieski prostokąt = strefa, przez którą lecą bańki',
      '',
      '[Spacja] start   [F] pełny ekran   [D] debug',
      '[1][2][3] poziom   [P] przerwa   [K] ostatnia bańka   [O] pożegnanie',
      '[Shift+N] nowa sesja',
    ]);
  }

  drawZone(g, z) {
    const w = z.right - z.left;
    const top = z.high[0];
    const height = z.low[1] - z.high[0];
    g.fillStyle(COLORS.palm.high, 0.1);
    g.fillRect(z.left, z.high[0], w, z.high[1] - z.high[0]);
    g.fillStyle(0xffffff, 0.06);
    g.fillRect(z.left, z.mid[0], w, z.mid[1] - z.mid[0]);
    g.fillStyle(COLORS.palm.low, 0.1);
    g.fillRect(z.left, z.low[0], w, z.low[1] - z.low[0]);
    // Ciemny pas na środku: tędy bańki nie lecą, żeby dziecko musiało się ruszyć.
    const dead = this.config.field.reach.minOffset * z.torso;
    g.fillStyle(0x000000, 0.18);
    g.fillRect(z.cx - dead, top, dead * 2, height);
    g.lineStyle(2, COLORS.zone, 0.6);
    g.strokeRect(z.left, top, w, height);
  }

  drawSkeleton(g, body, color, alpha) {
    const lm = body.landmarks;
    const minVis = this.config.tracking.minVisibility;
    g.lineStyle(4, color, alpha);
    for (const { start, end } of POSE_CONNECTIONS) {
      const a = lm[start];
      const b = lm[end];
      if (a.visibility < minVis || b.visibility < minVis) continue;
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
    g.fillStyle(color, alpha);
    for (const p of lm) {
      if (p.visibility >= minVis) g.fillCircle(p.x, p.y, 4);
    }
  }

  drawPlayerExtras(g, body, screenHeight) {
    // Progi "wysoko" i "nisko" jako krótkie poziome kreski na wysokości ciała.
    const half = body.torso * 1.2;
    g.lineStyle(2, COLORS.palm.high, 0.9);
    g.lineBetween(body.center.x - half, body.highY, body.center.x + half, body.highY);
    if (body.lowY !== null) {
      g.lineStyle(2, COLORS.palm.low, 0.9);
      g.lineBetween(body.center.x - half, body.lowY, body.center.x + half, body.lowY);
    }

    // Dłonie z hitboxem (kółko = obszar, którym dłoń trafia bańki).
    const radius = this.config.hands.palmRadius * screenHeight;
    for (const palm of body.palms) {
      const color = COLORS.palm[palm.zone];
      g.fillStyle(color, 0.35);
      g.fillCircle(palm.x, palm.y, radius);
      g.lineStyle(3, color, 1);
      g.strokeCircle(palm.x, palm.y, radius);
    }
  }
}
