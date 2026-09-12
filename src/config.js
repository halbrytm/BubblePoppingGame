// Wszystkie parametry gry w jednym miejscu.
// Po zmianie zapisz plik i odśwież stronę w przeglądarce (Cmd+R).
//
// Rozmiary i prędkości podajemy względem WYSOKOŚCI ekranu gry
// (0.1 = 10% wysokości), dzięki czemu nie zależą od rozdzielczości kamery.
// Czasy są w milisekundach (1000 ms = 1 s).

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

  bubbles: {
    // Promień bańki (ułamek wysokości ekranu). Najmniejsza musi być łatwa dla 3-latka.
    sizes: { small: 0.07, medium: 0.095, large: 0.12 },
    welcomeSize: 0.11,
    finalSize: 0.16,
    // Hitbox większy od obrazu bańki (1.25 = o 25%), żeby wybaczać niedokładność trackingu.
    hitboxScale: 1.25,
    // Kolory losowane dla każdej bańki. Bez żółci i pomarańczy (na naszym tle ich nie widać):
    // niebieskie, fiolety, czerwienie, raczej ciemniejsze.
    colors: [0x3b82f6, 0x6d5bd0, 0x9b4dca, 0xd6336c, 0xe5484d, 0x1c9aa8],
    // Ostatnia bańka: kolory, prędkość i czas, po którym odlatuje nieprzebita.
    finalBubble: {
      fill: 0xa99bff,
      rim: 0x6d5bd0,
      ring: [0x3b82f6, 0x6d5bd0, 0x9b4dca, 0xc2418f, 0xd6336c, 0x1c9aa8],
      speed: 0.07,
      timeoutMs: 30000,
    },
    // Falowanie toru lotu: wychylenie (ułamek wysokości ekranu) i czas jednej fali.
    pathWave: { amplitude: 0.035, periodMs: 2400 },
  },

  // Poziomy – każda sesja przechodzi przez wszystkie po kolei.
  // speed: wysokości ekranu na sekundę; concurrent: [min, max] baniek naraz.
  levels: [
    { name: 'prosty', durationMs: 90000, speed: 0.12, concurrent: [1, 1] },
    { name: 'średni', durationMs: 90000, speed: 0.2, concurrent: [1, 1] },
    { name: 'trudny', durationMs: 90000, speed: 0.16, concurrent: [2, 3] },
  ],

  field: {
    // Odstęp między znikającą a nową bańką.
    spawnGapMs: 900,
    // Po upływie czasu poziomu bańki na ekranie odlatują tyle razy szybciej.
    flyAwaySpeedFactor: 2.5,
    // Jak często bańka leci przez strefę: nad głową / na wysokości tułowia / nisko.
    bandWeights: { high: 0.3, mid: 0.4, low: 0.3 },
    // Jak często bańka leci pionowo (z góry na dół lub z dołu do góry).
    // Na wysokości tułowia zawsze pionowo, żeby nie wpadała prosto w ręce stojącego dziecka.
    verticalChance: 0.5,
    // Strefa zasięgu rąk, liczona od ciała dziecka (× długość tułowia).
    reach: {
      highTop: 0.7, // najwyżej: tyle nad nosem
      highBottom: 0.25,
      lowTop: 0.55, // nisko: tyle pod biodrami
      lowBottom: 0.95,
      smoothing: 0.05, // jak szybko strefa podąża za dzieckiem (0–1)
      // Bańki nie lecą prosto na dziecko: tor mija środek ciała o co najmniej
      // minOffset, a najdalej o stepSide (wtedy trzeba zrobić kilka kroków).
      minOffset: 0.9,
      stepSide: 2.2,
      // Jak często bańka leci w stronę, gdzie dziecko ma więcej miejsca.
      awaySideChance: 0.75,
    },
    // Strefa, gdy gra nie widzi dziecka (ułamki szerokości / wysokości ekranu).
    fallbackZone: { centerX: 0.5, torso: 0.16, high: [0.15, 0.25], mid: [0.35, 0.55], low: [0.7, 0.85] },
  },

  hourglass: {
    // Położenie środka (ułamek szerokości / wysokości ekranu) i wysokość klepsydry.
    x: 0.9,
    y: 0.23,
    height: 0.39,
    sandColor: 0xf1c27d,
    // Na poziomie trudnym ostatnia porcja piasku zmienia kolor.
    finalColor: 0xf4a3c0,
    finalPortion: 0.25, // jaka część czasu to "ostatnia porcja"
  },

  character: {
    size: 0.58, // wysokość postaci (ułamek wysokości ekranu)
    // Kluska staje obok dziecka, w odległości tylu długości tułowia od środka jego ciała.
    standGapTorso: 2.0,
    standX: 0.8, // gdzie staje, gdy gra nie widzi dziecka (ułamek szerokości)
    groundY: 0.97, // linia podłogi pod postacią (ułamek wysokości)
    walkMs: 1400, // czas wejścia / wyjścia
  },

  welcome: {
    // Co ile Kluska zachęca, jeśli bańka powitalna wciąż czeka.
    promptEveryMs: 8000,
  },

  farewell: {
    // Jeśli machania dziecka nie widać, gra kończy się i tak po tym czasie.
    waveTimeoutMs: 5000,
    // Machanie: dłoń nad barkami zmienia kierunek minSwings razy w oknie windowMs,
    // za każdym razem przesuwając się o amplitude × długość tułowia.
    wave: { windowMs: 1500, amplitude: 0.25, minSwings: 2 },
    // Chrapanie na ekranie końcowym: ile razy i z jaką przerwą, potem cisza.
    snoreRepeats: 4,
    snoreGapMs: 1200,
  },

  voice: {
    // Wysokość nagrań głosu (1.0 = bez zmian). Przyspiesza też nagranie; do ok. 1.2 brzmi naturalnie.
    pitch: 1.0,
    onScreenVolume: 1.0,
    offScreenVolume: 0.55, // zza kadru ciszej
    minGapMs: 4000, // minimalny odstęp między kwestiami zza kadru
    missesBeforeEncouragement: 3,
    nonVerbalChance: 0.3, // szansa na śmiech / "juhu" zamiast słów przy trafieniu wysoko / nisko
    // Tymczasowy głos (syntezator macOS), dopóki nie ma nagrań.
    ttsPitch: 1.5,
    ttsRate: 0.95,
  },

  audio: {
    musicVolume: 0.3,
    sfxVolume: 0.8,
    musicCrossfadeMs: 2000, // sklejanie końca muzyki z początkiem
    musicFadeOutMs: 3000, // wyciszenie, gdy Kluska zasypia
    // Wysokość "pyk" zależnie od wielkości bańki, z lekką losową różnicą.
    popPitch: { small: 1.25, medium: 1.0, large: 0.85, welcome: 0.95 },
    popPitchJitter: 0.06,
  },

  debug: {
    // Czy tryb debug (klawisz D) jest włączony od razu po starcie.
    visibleOnStart: false,
  },
};
