// Start podglądu wyglądu (preview.html). Kamera jest w tle, żeby ocenić,
// jak postacie i bańki wyglądają na tle prawdziwego pokoju.
// Parametry adresu: ?kamera=0 – bez kamery, ?strona=2 – od razu strona z bańkami,
// ?zrzut=1 – do zrzutów ekranu z Chrome bez okna.

import { CONFIG } from './config.js';
import { startCamera } from './camera.js';
import { PreviewScene } from './scenes/PreviewScene.js';

const params = new URLSearchParams(location.search);

async function boot() {
  let width = 1280;
  let height = 720;
  let camera = null;
  if (params.get('kamera') !== '0') {
    try {
      camera = await startCamera(document.getElementById('camera'), CONFIG.camera);
      width = camera.video.videoWidth;
      height = camera.video.videoHeight;
    } catch (err) {
      console.warn('[Bańki] podgląd bez kamery', err);
    }
  }
  // Bez kamery: szare tło, podobne jasnością do pokoju.
  if (!camera) document.getElementById('stage').style.background = '#a8a29a';

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width,
    height,
    transparent: true,
    banner: false,
    // ?zrzut=1: zegar oparty na setTimeout, żeby Chrome bez okna mógł przewinąć animacje.
    fps: { forceSetTimeOut: params.has('zrzut') },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [new PreviewScene(Number(params.get('strona')) || 1)],
  });
  document.getElementById('loader').hidden = true;
}

boot();
