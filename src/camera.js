// Kamera: włącza obraz z kamerki i podpina go do elementu <video>.
// Obraz zostaje w przeglądarce – nic nie jest nigdzie wysyłane.

export async function startCamera(video, cfg) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      width: { ideal: cfg.width },
      height: { ideal: cfg.height },
      facingMode: 'user',
    },
  });
  video.srcObject = stream;
  if (!video.videoWidth) {
    await new Promise((resolve) => video.addEventListener('loadedmetadata', resolve, { once: true }));
  }
  await video.play();

  return {
    video,
    // Wyłącza kamerę (gaśnie zielona lampka przy kamerce).
    stop() {
      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    },
  };
}
