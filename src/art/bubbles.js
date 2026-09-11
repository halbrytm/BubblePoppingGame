// Bańki: wygląd zwykłej i ostatniej bańki oraz efekt pęknięcia.
// Wszystko rysowane kształtami – bez plików graficznych.

// Zwykła bańka (także powitalna). Zwraca kontener – przesuwaj go jak każdy obiekt.
export function createBubble(scene, x, y, radius, color) {
  const g = scene.add.graphics();
  drawBody(g, radius, color, color);
  drawShine(g, radius);
  const inner = scene.add.container(0, 0, [g]);
  const bubble = scene.add.container(x, y, [inner]);
  wobble(scene, inner, bubble);
  return bubble;
}

// Ostatnia bańka: największa, z powoli obracającym się kolorowym pierścieniem
// i spokojnie rozświetlającymi się iskierkami (bez migania).
// colors: { fill, rim, ring: [6 kolorów] } – z config.bubbles.finalBubble.
export function createFinalBubble(scene, x, y, radius, colors) {
  const g = scene.add.graphics();
  drawBody(g, radius, colors.fill, colors.rim);

  const rainbow = scene.add.graphics();
  colors.ring.forEach((color, i) => {
    rainbow.lineStyle(radius * 0.075, color, 0.85);
    arc(rainbow, radius * 0.965, i * 60 - 2, i * 60 + 62);
  });

  const shine = scene.add.graphics();
  drawShine(shine, radius);

  const tweens = [];
  const sparkles = [0, 1, 2].map((i) => {
    const angle = Phaser.Math.DegToRad(30 + i * 120);
    const sparkle = scene.add.graphics({ x: Math.cos(angle) * radius * 0.55, y: Math.sin(angle) * radius * 0.55 });
    drawSparkle(sparkle, radius * 0.09);
    sparkle.setAlpha(0.15);
    tweens.push(scene.tweens.add({ targets: sparkle, alpha: 0.9, duration: 1800, delay: i * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
    return sparkle;
  });

  const inner = scene.add.container(0, 0, [g, rainbow, ...sparkles, shine]);
  const bubble = scene.add.container(x, y, [inner]);
  tweens.push(scene.tweens.add({ targets: rainbow, rotation: Math.PI * 2, duration: 14000, repeat: -1 }));
  bubble.once('destroy', () => tweens.forEach((t) => t.remove()));
  wobble(scene, inner, bubble);
  return bubble;
}

// Pęknięcie: rozchodzący się pierścień i kropelki. Krótkie i miękkie.
export function popEffect(scene, x, y, radius, color, layer) {
  const ring = scene.add.circle(x, y, radius);
  ring.setStrokeStyle(Math.max(2, radius * 0.07), color, 0.9);
  layer?.add(ring);
  scene.tweens.add({ targets: ring, scale: 1.35, alpha: 0, duration: 280, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });

  const count = 10;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
    const drop = scene.add.circle(
      x + Math.cos(angle) * radius * 0.85,
      y + Math.sin(angle) * radius * 0.85,
      radius * Phaser.Math.FloatBetween(0.04, 0.08),
      i % 3 === 0 ? 0xffffff : color,
      0.95,
    );
    layer?.add(drop);
    const distance = radius * Phaser.Math.FloatBetween(0.45, 0.8);
    scene.tweens.add({
      targets: drop,
      x: drop.x + Math.cos(angle) * distance,
      y: drop.y + Math.sin(angle) * distance + radius * 0.25,
      alpha: 0,
      scale: 0.4,
      duration: Phaser.Math.Between(380, 520),
      ease: 'Quad.easeOut',
      onComplete: () => drop.destroy(),
    });
  }
}

// Bańka lekko "oddycha" – zmienia kształt jak prawdziwa.
function wobble(scene, target, owner) {
  const tween = scene.tweens.add({
    targets: target,
    scaleX: { from: 0.96, to: 1.04 },
    scaleY: { from: 1.04, to: 0.96 },
    duration: Phaser.Math.Between(650, 950),
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
  owner.once('destroy', () => tween.remove());
}

function drawBody(g, r, fill, rim) {
  g.fillStyle(fill, 0.2);
  g.fillCircle(0, 0, r);
  // Poświata przy krawędzi – bańka jest najbardziej kolorowa na brzegu.
  for (let i = 0; i < 5; i++) {
    g.lineStyle(r * 0.06, rim, 0.06 + i * 0.07);
    g.strokeCircle(0, 0, r * (0.74 + i * 0.055));
  }
  g.lineStyle(Math.max(3, r * 0.045), rim, 0.95);
  g.strokeCircle(0, 0, r);
}

function drawShine(g, r) {
  g.lineStyle(r * 0.09, 0xffffff, 0.8);
  arc(g, r * 0.7, 200, 245);
  const a = Phaser.Math.DegToRad(258);
  g.fillStyle(0xffffff, 0.9);
  g.fillCircle(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.055);
  g.lineStyle(r * 0.05, 0xffffff, 0.35);
  arc(g, r * 0.76, 20, 60);
}

function drawSparkle(g, size) {
  const points = [];
  for (let k = 0; k < 8; k++) {
    const angle = (k * Math.PI) / 4;
    const d = k % 2 === 0 ? size : size * 0.3;
    points.push({ x: Math.cos(angle) * d, y: Math.sin(angle) * d });
  }
  g.fillStyle(0xffffff, 1);
  g.fillPoints(points, true);
}

function arc(g, radius, fromDeg, toDeg) {
  g.beginPath();
  g.arc(0, 0, radius, Phaser.Math.DegToRad(fromDeg), Phaser.Math.DegToRad(toDeg));
  g.strokePath();
}
