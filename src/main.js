// Start gry: włącza kamerę, tracking i dźwięk, potem uruchamia Phaser.
// Parametry adresu (do testów): ?etap=poziom-3 – start od razu od etapu,
// ?debug=1 – tryb debug od początku, ?zrzut=1 – zegar dla Chrome bez okna,
// ?kamera=0 – bez kamery i trackingu (sama gra, do zrzutów ekranu).

import { CONFIG } from './config.js';
import { startCamera } from './camera.js';
import { PoseTracker } from './tracking/poseTracker.js';
import { AudioSystem } from './audio/AudioSystem.js';
import { GameScene } from './scenes/GameScene.js';

const loader = document.getElementById('loader');
const errorBox = document.getElementById('error');
const params = new URLSearchParams(location.search);

async function boot() {
  const audio = new AudioSystem(); // pliki dźwiękowe wczytują się w tle
  const tracker = new PoseTracker(CONFIG.tracking);
  const withCamera = params.get('kamera') !== '0';
  // Kamera i model trackingu ładują się równolegle – szybszy start.
  const [camera] = await Promise.all([
    withCamera ? startCamera(document.getElementById('camera'), CONFIG.camera) : null,
    tracker.init(),
  ]);
  if (!camera) document.getElementById('stage').style.background = '#a8a29a';

  const videoWidth = camera ? camera.video.videoWidth : CONFIG.camera.width;
  const videoHeight = camera ? camera.video.videoHeight : CONFIG.camera.height;
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    // Świat gry ma dokładnie wymiary obrazu z kamery, więc punkty ciała
    // i obraz tła zawsze się pokrywają.
    width: videoWidth,
    height: videoHeight,
    transparent: true,
    banner: false,
    fps: { forceSetTimeOut: params.has('zrzut') },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [
      new GameScene({
        camera,
        tracker,
        audio,
        options: { startPhase: params.get('etap'), debug: params.has('debug') },
      }),
    ],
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
