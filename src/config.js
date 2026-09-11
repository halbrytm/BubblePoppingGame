// Wszystkie parametry gry w jednym miejscu.
// Po zmianie zapisz plik i odśwież stronę w przeglądarce (Cmd+R).
//
// Rozmiary podajemy jako ułamek WYSOKOŚCI ekranu gry (0.1 = 10% wysokości),
// dzięki czemu nie zależą od rozdzielczości kamery.

export const CONFIG = {
  camera: {
    // Preferowana rozdzielczość – kamera może dać inną, gra się dopasuje.
    width: 1280,
    height: 720,
  },

  tracking: {
    modelPath: 'models/pose_landmarker_full.task',
    // Ile osób naraz wykrywa tracking (dziecko + rodzic + zapas).
    maxPeople: 3,
    minDetectionConfidence: 0.5,
    minPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    // Punkt ciała (np. dłoń) z pewnością niższą niż ta uznajemy za niewidoczny.
    minVisibility: 0.5,
  },

  players: {
    // Ilu graczy gra naraz. Teraz 1, w przyszłości 2.
    count: 1,
    // Graczem jest osoba, której głowa jest najniżej w kadrze (dziecko jest niższe).
    // Inna osoba musi być "najniższa" przez tyle ms, zanim gra przełączy się na nią
    // (żeby rodzic, który na chwilę kucnie, nie przejął gry).
    switchAfterMs: 1500,
    // Po tylu ms bez wykrycia uznajemy, że osoba wyszła z kadru.
    lostAfterMs: 1500,
    // O ile (ułamek wysokości ekranu) osoba może się przesunąć między klatkami
    // i nadal być uznana za tę samą.
    matchDistance: 0.35,
  },

  hands: {
    // Promień dłoni używany do trafiania baniek (ułamek wysokości ekranu).
    palmRadius: 0.035,
  },

  reach: {
    // Rozmiar ciała = długość tułowia (od barków do bioder).
    // "Wysoko": dłoń wyżej niż nos o highMargin × rozmiar ciała (czyli nad głową).
    highMargin: 0.35,
    // "Nisko": dłoń niżej niż biodra o lowMargin × rozmiar ciała (przy podłodze).
    lowMargin: 0.6,
  },

  debug: {
    // Czy tryb debug (klawisz D) jest włączony od razu po starcie.
    visibleOnStart: false,
  },
};
