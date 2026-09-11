// Pełny ekran (klawisz F). Obejmuje całą stronę, więc obraz z kamery też.
export function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}
