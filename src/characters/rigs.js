// Wygląd postaci – trzy propozycje z prostych kształtów.
//
// Każda funkcja build...(scene, s) zwraca te same "części", z których korzysta
// Character.js: body (całe ciało), eyesOpen, eyesClosed, mouthIdle, mouthOpen,
// armLeft, armRight. Nową postać (np. z rysunku dziecka) dodaje się, pisząc
// kolejną taką funkcję – animacje działają bez zmian.
//
// Układ współrzędnych: (0, 0) to punkt na podłodze pod postacią, y rośnie w dół.
// Wymiary w kodzie to ułamki wysokości postaci s.

const gfx = (scene, x = 0, y = 0) => scene.add.graphics({ x, y });

// Elipsa z obwódką (najpierw większa w kolorze obwódki, potem właściwa).
function blob(g, x, y, w, h, fill, outline, lw) {
  g.fillStyle(outline, 1);
  g.fillEllipse(x, y, w + lw * 2, h + lw * 2);
  g.fillStyle(fill, 1);
  g.fillEllipse(x, y, w, h);
}

function eyesOpen(scene, s, dx, y, rx, ry, color) {
  const g = gfx(scene);
  for (const side of [-1, 1]) {
    g.fillStyle(color, 1);
    g.fillEllipse(side * dx * s, y * s, rx * 2 * s, ry * 2 * s);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(side * dx * s + rx * 0.35 * s, y * s - ry * 0.4 * s, rx * 0.4 * s);
  }
  return g;
}

// Zamknięte oczy: łuki "‿" – do mrugania i spania.
function eyesClosed(scene, s, dx, y, rx, color) {
  const g = gfx(scene);
  g.lineStyle(s * 0.016, color, 1);
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(side * dx * s, y * s - rx * 0.5 * s, rx * 1.1 * s, 0.2 * Math.PI, 0.8 * Math.PI);
    g.strokePath();
  }
  return g;
}

function cheeks(scene, s, dx, y, color) {
  const g = gfx(scene);
  g.fillStyle(color, 0.55);
  for (const side of [-1, 1]) g.fillEllipse(side * dx * s, y * s, 0.085 * s, 0.05 * s);
  return g;
}

function smile(scene, s, y, r, color) {
  const g = gfx(scene, 0, y * s);
  g.lineStyle(s * 0.016, color, 1);
  g.beginPath();
  g.arc(0, -r * 0.7 * s, r * s, 0.2 * Math.PI, 0.8 * Math.PI);
  g.strokePath();
  return g;
}

// Otwarta buzia – przy mówieniu "kłapie" (zmienia wysokość).
function openMouth(scene, s, y, w, h, color, tongue) {
  const g = gfx(scene, 0, y * s);
  g.fillStyle(color, 1);
  g.fillEllipse(0, 0, w * s, h * s);
  g.fillStyle(tongue, 1);
  g.fillEllipse(0, h * 0.2 * s, w * 0.55 * s, h * 0.45 * s);
  return g;
}

// Ręka: elipsa zaczepiona w "barku" (px, py), obraca się wokół niego.
function arm(scene, s, px, py, side, w, h, fill, outline, lw) {
  const g = gfx(scene, side * px * s, py * s);
  blob(g, side * (w / 2 - 0.02) * s, 0, w * s, h * s, fill, outline, lw);
  return g;
}

// A · Puszek – chmurka. Unosi się nad podłogą, ma puchate rączki.
export function buildPuszek(scene, s) {
  const C = { body: 0xf5faff, shade: 0xdde9f6, outline: 0x9db6d4, eye: 0x3b3a5a, cheek: 0xffb0c0, mouth: 0x5a3f5e, tongue: 0xff9fb2 };
  const lw = s * 0.014;
  const puffs = [[0, -0.5, 0.33], [-0.3, -0.37, 0.22], [0.3, -0.37, 0.22], [-0.15, -0.7, 0.2], [0.17, -0.68, 0.19]];

  const cloud = gfx(scene);
  cloud.fillStyle(C.outline, 1);
  for (const [x, y, r] of puffs) cloud.fillCircle(x * s, y * s, r * s + lw);
  cloud.fillRect(-0.3 * s, -0.37 * s, 0.6 * s, 0.22 * s + lw);
  cloud.fillStyle(C.body, 1);
  for (const [x, y, r] of puffs) cloud.fillCircle(x * s, y * s, r * s);
  cloud.fillRect(-0.3 * s, -0.37 * s, 0.6 * s, 0.22 * s);
  cloud.fillStyle(C.shade, 1);
  cloud.fillEllipse(0, -0.22 * s, 0.6 * s, 0.09 * s);

  const parts = {
    armLeft: arm(scene, s, 0.46, -0.36, -1, 0.2, 0.12, C.body, C.outline, lw),
    armRight: arm(scene, s, 0.46, -0.36, 1, 0.2, 0.12, C.body, C.outline, lw),
    eyesOpen: eyesOpen(scene, s, 0.12, -0.55, 0.035, 0.05, C.eye),
    eyesClosed: eyesClosed(scene, s, 0.12, -0.55, 0.035, C.eye),
    mouthIdle: smile(scene, s, -0.45, 0.045, C.mouth),
    mouthOpen: openMouth(scene, s, -0.44, 0.08, 0.07, C.mouth, C.tongue),
  };
  const body = scene.add.container(0, 0, [
    cloud, parts.armLeft, parts.armRight, cheeks(scene, s, 0.21, -0.46, C.cheek),
    parts.eyesOpen, parts.eyesClosed, parts.mouthIdle, parts.mouthOpen,
  ]);
  return {
    ...parts, body, size: s,
    armLength: 0.18 * s,
    armAngles: { rest: 0.7, raised: -1.25 },
    bob: 0.035, // chmurka mocniej faluje w powietrzu
    sleepFrom: { x: 0.2 * s, y: -0.88 * s },
  };
}

// B · Tupik – okrągły ptaszek. Macha skrzydełkami, ma czubek na głowie.
export function buildTupik(scene, s) {
  const C = { body: 0xffc59c, outline: 0xdf9265, belly: 0xfff0e2, wing: 0xffad7a, beak: 0xf7a23b, beakDark: 0x7a3f24, feet: 0xf2a04e, eye: 0x352a2a, cheek: 0xff9aae };
  const lw = s * 0.014;

  const feet = gfx(scene);
  for (const side of [-1, 1]) blob(feet, side * 0.1 * s, -0.035 * s, 0.13 * s, 0.055 * s, C.feet, C.outline, lw * 0.7);

  const tuft = gfx(scene);
  const feathers = [[-0.05, -0.84, 0.05], [0.01, -0.88, 0.055], [0.07, -0.83, 0.045]];
  tuft.fillStyle(C.outline, 1);
  for (const [x, y, r] of feathers) tuft.fillCircle(x * s, y * s, r * s + lw);
  tuft.fillStyle(C.wing, 1);
  for (const [x, y, r] of feathers) tuft.fillCircle(x * s, y * s, r * s);

  const round = gfx(scene);
  round.fillStyle(C.outline, 1);
  round.fillCircle(0, -0.45 * s, 0.4 * s + lw);
  round.fillStyle(C.body, 1);
  round.fillCircle(0, -0.45 * s, 0.4 * s);
  round.fillStyle(C.belly, 1);
  round.fillEllipse(0, -0.31 * s, 0.46 * s, 0.42 * s);

  // Dziób zamknięty i otwarty (otwarty "kłapie" przy mówieniu).
  const beakClosed = gfx(scene, 0, -0.47 * s);
  beakClosed.fillStyle(C.beak, 1);
  beakClosed.fillTriangle(-0.065 * s, -0.035 * s, 0.065 * s, -0.035 * s, 0, 0.05 * s);
  const beakOpen = gfx(scene, 0, -0.46 * s);
  beakOpen.fillStyle(C.beakDark, 1);
  beakOpen.fillEllipse(0, 0.005 * s, 0.1 * s, 0.07 * s);
  beakOpen.fillStyle(C.beak, 1);
  beakOpen.fillTriangle(-0.065 * s, -0.04 * s, 0.065 * s, -0.04 * s, 0, -0.005 * s);
  beakOpen.fillTriangle(-0.05 * s, 0.015 * s, 0.05 * s, 0.015 * s, 0, 0.055 * s);

  const parts = {
    armLeft: arm(scene, s, 0.33, -0.47, -1, 0.24, 0.13, C.wing, C.outline, lw),
    armRight: arm(scene, s, 0.33, -0.47, 1, 0.24, 0.13, C.wing, C.outline, lw),
    eyesOpen: eyesOpen(scene, s, 0.13, -0.56, 0.04, 0.048, C.eye),
    eyesClosed: eyesClosed(scene, s, 0.13, -0.56, 0.04, C.eye),
    mouthIdle: beakClosed,
    mouthOpen: beakOpen,
  };
  const body = scene.add.container(0, 0, [
    feet, tuft, round, parts.armLeft, parts.armRight, cheeks(scene, s, 0.23, -0.46, C.cheek),
    parts.eyesOpen, parts.eyesClosed, parts.mouthIdle, parts.mouthOpen,
  ]);
  return {
    ...parts, body, size: s,
    armLength: 0.22 * s,
    armAngles: { rest: 1.2, raised: -0.9 },
    bob: 0.015,
    sleepFrom: { x: 0.22 * s, y: -0.9 * s },
  };
}

// C · Kluska – miękki stworek z długimi uszkami.
export function buildKluska(scene, s) {
  const C = { body: 0xbfe6cf, outline: 0x85c09e, belly: 0xe9f8ef, earInner: 0xffc0cd, feet: 0x9dd3b3, eye: 0x2e3a44, cheek: 0xffa5b5, mouth: 0x4a3340, tongue: 0xff9fb2 };
  const lw = s * 0.014;

  const ears = [-1, 1].map((side) => {
    const ear = gfx(scene, side * 0.13 * s, -0.68 * s);
    ear.rotation = side * 0.2;
    blob(ear, 0, -0.15 * s, 0.14 * s, 0.34 * s, C.body, C.outline, lw);
    ear.fillStyle(C.earInner, 1);
    ear.fillEllipse(0, -0.15 * s, 0.07 * s, 0.24 * s);
    return ear;
  });

  const feet = gfx(scene);
  for (const side of [-1, 1]) blob(feet, side * 0.13 * s, -0.035 * s, 0.17 * s, 0.07 * s, C.feet, C.outline, lw);

  const egg = gfx(scene);
  blob(egg, 0, -0.38 * s, 0.64 * s, 0.7 * s, C.body, C.outline, lw);
  egg.fillStyle(C.belly, 1);
  egg.fillEllipse(0, -0.24 * s, 0.38 * s, 0.34 * s);

  const parts = {
    // Duże rączki – lepiej widać, co Kluska pokazuje.
    armLeft: arm(scene, s, 0.28, -0.36, -1, 0.26, 0.14, C.body, C.outline, lw),
    armRight: arm(scene, s, 0.28, -0.36, 1, 0.26, 0.14, C.body, C.outline, lw),
    eyesOpen: eyesOpen(scene, s, 0.12, -0.49, 0.045, 0.055, C.eye),
    eyesClosed: eyesClosed(scene, s, 0.12, -0.49, 0.045, C.eye),
    mouthIdle: smile(scene, s, -0.4, 0.045, C.mouth),
    mouthOpen: openMouth(scene, s, -0.39, 0.08, 0.07, C.mouth, C.tongue),
  };
  const body = scene.add.container(0, 0, [
    ...ears, feet, egg, parts.armLeft, parts.armRight, cheeks(scene, s, 0.21, -0.4, C.cheek),
    parts.eyesOpen, parts.eyesClosed, parts.mouthIdle, parts.mouthOpen,
  ]);
  return {
    ...parts, body, size: s,
    armLength: 0.24 * s,
    armAngles: { rest: 1.05, raised: -0.95 },
    bob: 0.015,
    sleepFrom: { x: 0.24 * s, y: -0.95 * s },
  };
}

export const CHARACTERS = {
  puszek: { name: 'Puszek – chmurka', build: buildPuszek },
  tupik: { name: 'Tupik – ptaszek', build: buildTupik },
  kluska: { name: 'Kluska – stworek z uszkami', build: buildKluska },
};
