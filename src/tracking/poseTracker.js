// Tracking ciała: MediaPipe Pose Landmarker znajduje na obrazie z kamery
// do kilku osób i dla każdej zwraca 33 punkty ciała (nos, barki, dłonie, biodra...).
// Model i biblioteka leżą lokalnie w projekcie – działa bez internetu.

import { FilesetResolver, PoseLandmarker } from '../../vendor/mediapipe/vision_bundle.mjs';

// Pary punktów, które łączymy liniami, rysując szkielet.
export const POSE_CONNECTIONS = PoseLandmarker.POSE_CONNECTIONS;

export class PoseTracker {
  constructor(cfg) {
    this.cfg = cfg;
    this.landmarker = null;
    this.delegate = null;
    this.lastVideoTime = -1;
    this.fps = 0;
    this.frames = 0;
    this.fpsWindowStart = performance.now();
  }

  async init() {
    const fileset = await FilesetResolver.forVisionTasks(
      new URL('vendor/mediapipe/wasm', document.baseURI).href,
    );
    const options = (delegate) => ({
      baseOptions: {
        modelAssetPath: new URL(this.cfg.modelPath, document.baseURI).href,
        delegate,
      },
      runningMode: 'VIDEO',
      numPoses: this.cfg.maxPeople,
      minPoseDetectionConfidence: this.cfg.minDetectionConfidence,
      minPosePresenceConfidence: this.cfg.minPresenceConfidence,
      minTrackingConfidence: this.cfg.minTrackingConfidence,
    });

    // Karta graficzna (GPU) jest dużo szybsza; procesor (CPU) to zapasowe wyjście.
    try {
      this.landmarker = await PoseLandmarker.createFromOptions(fileset, options('GPU'));
      this.delegate = 'GPU';
    } catch (err) {
      console.warn('[Bańki] GPU niedostępne, używam CPU', err);
      this.landmarker = await PoseLandmarker.createFromOptions(fileset, options('CPU'));
      this.delegate = 'CPU';
    }
    console.log(`[Bańki] tracking gotowy (${this.delegate})`);
  }

  // Zwraca listę osób wykrytych w nowej klatce kamery albo null, jeśli nowej klatki
  // jeszcze nie ma. Każda osoba to tablica 33 punktów {x, y, visibility}
  // w pikselach ekranu gry, już w lustrzanym odbiciu (jak obraz tła).
  detect(video, width, height) {
    if (!this.landmarker || video.readyState < 2 || video.currentTime === this.lastVideoTime) {
      return null;
    }
    this.lastVideoTime = video.currentTime;
    const result = this.landmarker.detectForVideo(video, performance.now());
    this.countFrame();

    return result.landmarks.map((pose) =>
      pose.map((p) => ({
        x: (1 - p.x) * width,
        y: p.y * height,
        visibility: p.visibility ?? 1,
      })),
    );
  }

  countFrame() {
    this.frames++;
    const now = performance.now();
    if (now - this.fpsWindowStart >= 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.fpsWindowStart));
      this.frames = 0;
      this.fpsWindowStart = now;
    }
  }
}
