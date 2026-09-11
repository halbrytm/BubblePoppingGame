// Klepsydra – jedyny "zegar" w grze, bez cyfr. Piasek przesypuje się przez czas
// poziomu, w przerwie klepsydra się obraca.

const WOOD = 0xc9a27e;
const WOOD_DARK = 0xa27b58;
const GLASS = 0xffffff;

export class Hourglass {
  constructor(scene, x, y, height, colors) {
    this.scene = scene;
    this.h = height;
    this.colors = colors; // { sand }
    this.progress = 0; // 0 = cały piasek na górze, 1 = cały na dole
    this.topColor = colors.sand;
    this.g = scene.add.graphics();
    this.root = scene.add.container(x, y, [this.g]);

    this.bulbLength = 0.4 * height;
    this.neck = 0.028 * height;
    this.bulbWidth = 0.21 * height;
    this.buildAreaTable();
    this.draw();
  }

  // Połowa szerokości szkła w odległości t od szyjki (0 = szyjka, 1 = szeroki koniec).
  halfWidth(t) {
    return this.neck + (this.bulbWidth - this.neck) * Math.sin((Math.min(1, t) * Math.PI) / 2);
  }

  // Tabela pola powierzchni od szyjki do t – dzięki niej piasek ubywa równo w czasie.
  buildAreaTable() {
    const steps = 60;
    this.areaTable = [0];
    for (let i = 1; i <= steps; i++) {
      const t0 = (i - 1) / steps;
      const t1 = i / steps;
      this.areaTable.push(this.areaTable[i - 1] + (this.halfWidth(t0) + this.halfWidth(t1)) * (t1 - t0));
    }
    this.totalArea = this.areaTable[steps];
    this.capacity = 0.85 * this.totalArea; // piasku jest trochę mniej niż miejsca w bańce szkła
  }

  levelForArea(area) {
    const table = this.areaTable;
    const steps = table.length - 1;
    for (let i = 1; i <= steps; i++) {
      if (table[i] >= area) {
        const f = (area - table[i - 1]) / (table[i] - table[i - 1] || 1);
        return (i - 1 + f) / steps;
      }
    }
    return 1;
  }

  // Obrys fragmentu bańki szkła od tFrom do tTo; dir -1 = górna, +1 = dolna.
  bulbPoints(dir, tFrom, tTo) {
    const n = 16;
    const left = [];
    const right = [];
    for (let i = 0; i <= n; i++) {
      const t = tFrom + ((tTo - tFrom) * i) / n;
      const y = dir * t * this.bulbLength;
      left.push({ x: -this.halfWidth(t), y });
      right.push({ x: this.halfWidth(t), y });
    }
    return [...left, ...right.reverse()];
  }

  setProgress(progress) {
    this.progress = Phaser.Math.Clamp(progress, 0, 1);
    this.draw();
  }

  // Natychmiastowe ustawienie stanu (bez animacji), np. przy starcie poziomu.
  reset(progress = 0) {
    this.flipTween?.remove();
    this.colorTween?.remove();
    this.flipTween = null;
    this.colorTween = null;
    this.root.rotation = 0;
    this.topColor = this.colors.sand;
    this.setProgress(progress);
  }

  // Płynna zmiana koloru piasku na górze (ostatnia porcja na poziomie trudnym).
  fadeTopColor(color, durationMs) {
    const from = Phaser.Display.Color.ValueToColor(this.topColor);
    const to = Phaser.Display.Color.ValueToColor(color);
    this.colorTween = this.scene.tweens.addCounter({
      from: 0,
      to: 100,
      duration: durationMs,
      onUpdate: (tween) => {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, tween.getValue());
        this.topColor = Phaser.Display.Color.GetColor(c.r, c.g, c.b);
        this.draw();
      },
    });
  }

  // Obrót o 180°. Po obrocie pełny dół staje się pełną górą – startuje nowy poziom.
  flip(durationMs = 900) {
    return new Promise((resolve) => {
      this.flipTween = this.scene.tweens.add({
        targets: this.root,
        rotation: Math.PI,
        duration: durationMs,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          this.root.rotation = 0;
          this.progress = 0;
          this.topColor = this.colors.sand;
          this.draw();
          resolve();
        },
      });
    });
  }

  draw() {
    const g = this.g;
    const H = this.h;
    const line = Math.max(2, H * 0.014);
    g.clear();

    g.fillStyle(GLASS, 0.28);
    g.fillPoints(this.bulbPoints(-1, 0, 1), true);
    g.fillPoints(this.bulbPoints(1, 0, 1), true);

    // Piasek na górze leży przy szyjce i ubywa od góry.
    const remaining = 1 - this.progress;
    if (remaining > 0.001) {
      const tTop = this.levelForArea(remaining * this.capacity);
      g.fillStyle(this.topColor, 1);
      g.fillPoints(this.bulbPoints(-1, 0, tTop), true);
    }

    // Piasek na dole rośnie od dna.
    const tBottom = this.levelForArea(this.totalArea - this.progress * this.capacity);
    if (this.progress > 0.001) {
      g.fillStyle(this.colors.sand, 1);
      g.fillPoints(this.bulbPoints(1, tBottom, 1), true);
    }

    // Strużka piasku przez szyjkę.
    if (this.progress > 0 && this.progress < 1) {
      g.lineStyle(line, this.topColor, 1);
      g.lineBetween(0, 0, 0, tBottom * this.bulbLength);
    }

    // Szkło: kontur i odblask.
    g.lineStyle(line, GLASS, 0.85);
    g.strokePoints(this.bulbPoints(-1, 0, 1), true);
    g.strokePoints(this.bulbPoints(1, 0, 1), true);
    g.lineStyle(line, GLASS, 0.6);
    g.lineBetween(-this.bulbWidth * 0.62, -this.bulbLength * 0.85, -this.bulbWidth * 0.5, -this.bulbLength * 0.5);
    g.lineBetween(-this.bulbWidth * 0.62, this.bulbLength * 0.85, -this.bulbWidth * 0.5, this.bulbLength * 0.5);

    // Drewniana rama: słupki i dwie podstawy.
    const capH = 0.08 * H;
    const capW = 0.62 * H;
    const postW = 0.035 * H;
    const postX = capW / 2 - 0.06 * H;
    g.fillStyle(WOOD_DARK, 1);
    g.fillRect(-postX - postW / 2, -this.bulbLength, postW, this.bulbLength * 2);
    g.fillRect(postX - postW / 2, -this.bulbLength, postW, this.bulbLength * 2);
    g.fillStyle(WOOD, 1);
    g.lineStyle(Math.max(1.5, H * 0.008), WOOD_DARK, 1);
    for (const top of [-this.bulbLength - capH, this.bulbLength]) {
      g.fillRoundedRect(-capW / 2, top, capW, capH, capH * 0.35);
      g.strokeRoundedRect(-capW / 2, top, capW, capH, capH * 0.35);
    }
  }
}
