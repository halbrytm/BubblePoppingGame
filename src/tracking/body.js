// Ciało: z 33 punktów trackingu wylicza to, czego potrzebuje gra –
// położenie dłoni, wysokość głowy i progi "wysoko" / "nisko".

// Numery punktów w MediaPipe Pose (pełna lista: 33 punkty).
export const LM = {
  NOSE: 0,
  L_SHOULDER: 11,
  R_SHOULDER: 12,
  L_WRIST: 15,
  R_WRIST: 16,
  L_PINKY: 17,
  R_PINKY: 18,
  L_INDEX: 19,
  R_INDEX: 20,
  L_HIP: 23,
  R_HIP: 24,
};

const PALM_POINTS = {
  left: [LM.L_WRIST, LM.L_INDEX, LM.L_PINKY],
  right: [LM.R_WRIST, LM.R_INDEX, LM.R_PINKY],
};

// Zwraca opis ciała albo null, jeśli nie widać barków (wtedy nie ma na czym się oprzeć).
export function analyzeBody(landmarks, config) {
  const minVis = config.tracking.minVisibility;
  const visible = (i) => landmarks[i].visibility >= minVis;
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  if (!visible(LM.L_SHOULDER) || !visible(LM.R_SHOULDER)) return null;

  const shoulderMid = mid(landmarks[LM.L_SHOULDER], landmarks[LM.R_SHOULDER]);
  const hipsVisible = visible(LM.L_HIP) && visible(LM.R_HIP);
  const hipMid = hipsVisible ? mid(landmarks[LM.L_HIP], landmarks[LM.R_HIP]) : null;

  // Rozmiar ciała: długość tułowia; gdy bioder nie widać – szacunek z szerokości barków.
  const torso = hipMid
    ? dist(shoulderMid, hipMid)
    : dist(landmarks[LM.L_SHOULDER], landmarks[LM.R_SHOULDER]) * 1.2;

  const headY = visible(LM.NOSE) ? landmarks[LM.NOSE].y : shoulderMid.y - torso * 0.5;
  const hipY = hipMid ? hipMid.y : shoulderMid.y + torso;

  // Progi liczone względem ciała dziecka, a nie ekranu.
  const highY = headY - config.reach.highMargin * torso;
  const lowY = hipMid ? hipMid.y + config.reach.lowMargin * torso : null;

  const palms = [];
  for (const [side, points] of Object.entries(PALM_POINTS)) {
    if (!visible(points[0])) continue; // bez nadgarstka nie ma dłoni
    const seen = points.filter(visible).map((i) => landmarks[i]);
    const x = seen.reduce((sum, p) => sum + p.x, 0) / seen.length;
    const y = seen.reduce((sum, p) => sum + p.y, 0) / seen.length;
    let zone = 'normal';
    if (y < highY) zone = 'high';
    else if (lowY !== null && y > lowY) zone = 'low';
    palms.push({ side, x, y, zone });
  }

  return { landmarks, center: shoulderMid, headY, hipY, torso, highY, lowY, palms };
}
