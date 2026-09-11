// Start gry: włącza kamerę i tracking, potem uruchamia Phaser.

import { CONFIG } from './config.js';
import { startCamera } from './camera.js';
import { PoseTracker } from './tracking/poseTracker.js';
import { TrackingScene } from './scenes/TrackingScene.js';

const loader = document.getElementById('loader');
const errorBox = document.getElementById('error');

async function boot() {
  const tracker = new PoseTracker(CONFIG.tracking);
  // Kamera i model trackingu ładują się równolegle – szybszy start.
  const [camera] = await Promise.all([
    startCamera(document.getElementById('camera'), CONFIG.camera),
    tracker.init(),
  ]);

  const { videoWidth, videoHeight } = camera.video;
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    // Świat gry ma dokładnie wymiary obrazu z kamery, więc punkty ciała
    // i obraz tła zawsze się pokrywają.
    width: videoWidth,
    height: videoHeight,
    transparent: true,
    banner: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [new TrackingScene({ camera, tracker })],
  });
  loader.hidden = true;
}

function showError(err) {
  console.error(err);
  loader.hidden = true;
  let message = `Coś poszło nie tak: ${err.message || err}`;
  if (err.name === 'NotAllowedError') {
    message = 'Brak zgody na kamerę. Kliknij ikonę kamery w pasku adresu, wybierz „Zezwalaj” i odśwież stronę (Cmd+R).';
  } else if (err.name === 'NotFoundError') {
    message = 'Nie znaleziono kamery.';
  } else if (err.name === 'NotReadableError') {
    message = 'Kamera jest zajęta przez inny program (np. FaceTime, Zoom). Zamknij go i odśwież stronę.';
  }
  errorBox.textContent = message;
  errorBox.hidden = false;
}

boot().catch(showError);
