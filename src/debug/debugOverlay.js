// Tryb debug (klawisz D): szkielet, dłonie z hitboxem, progi wysoko/nisko, FPS.
// Tylko dla rodzica i testów – dziecko go nie widzi, jeśli jest wyłączony.

import { POSE_CONNECTIONS } from '../tracking/poseTracker.js';

const COLORS = {
  player: 0x7cffb2,
  other: 0xb0b4ba,
  palm: { normal: 0xffffff, high: 0xffe066, low: 0x66ccff },
};

export class DebugOverlay {
  constructor(scene, config) {
    this.config = config;
    this.graphics = scene.add.graphics().setDepth(1000);
    this.text = scene.add
      .text(12, 12, '', {
        fontFamily: 'Menlo, monospace',
        fontSize: '16px',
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

  draw({ people, playerIds, tracker, gameFps, screenHeight }) {
    if (!this.visible) return;
    const g = this.graphics;
    g.clear();

    for (const person of people) {
      if (!person.visible) continue;
      const isPlayer = playerIds.includes(person.id);
      this.drawSkeleton(g, person.body, isPlayer ? COLORS.player : COLORS.other, isPlayer ? 1 : 0.5);
      if (isPlayer) this.drawPlayerExtras(g, person.body, screenHeight);
    }

    const visibleCount = people.filter((p) => p.visible).length;
    this.text.setText([
      `FPS gry: ${Math.round(gameFps)}`,
      `Tracking: ${tracker.fps}/s (${tracker.delegate})`,
      `Osoby w kadrze: ${visibleCount}`,
      `Gracz: ${playerIds.length ? playerIds.map((id) => '#' + id).join(', ') : 'brak'}`,
      '',
      'Dłoń: biała = zwykle',
      '      żółta = wysoko',
      '      niebieska = nisko',
      '',
      '[D] debug  [F] pełny ekran',
    ]);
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
