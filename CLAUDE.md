# CLAUDE.md – instrukcje techniczne

Wizja, zasady gry i plan pracy: **GAME.md** (źródło prawdy o tym, jak gra działa dla dziecka).

## Współpraca
- Użytkownik nie jest programistą. Mów po polsku, prostym językiem, krok po kroku; wyjaśniaj pojęcia techniczne.
- Decyzje o tym, jak gra wygląda i działa dla dziecka, podejmuje użytkownik – pytaj, gdy coś nie wynika z GAME.md.
- Po każdym kroku: jak uruchomić grę i co dokładnie przetestować.
- Commit po każdym działającym kroku. Pomysły spoza zakresu PoC zapisuj w GAME.md („Pomysły na później”), nie buduj ich.
- Repozytorium na GitHubie musi być **prywatne** (będą w nim nagrania głosu): `halbrytm/BubblePoppingGame`, remote `origin`, gałąź `main`. Po każdym commicie: `git push`.
- GitHub CLI nie jest w PATH: `~/.local/bin/gh`. Autor commitów: adres noreply GitHuba (ustawiony w lokalnym configu repo).

## Stack
- Przeglądarka (Chrome), czysty JavaScript w modułach ES, **bez procesu budowania** i bez npm.
- **Phaser 3.90.0** – `vendor/phaser/phaser.min.js`, globalny `Phaser`.
- **MediaPipe Tasks Vision 1.0.1** (Pose Landmarker) – `vendor/mediapipe/` (bundle + wasm), model `models/pose_landmarker_full.task`.
- Wszystko lokalnie w repo – gra działa bez internetu, obraz z kamery nie opuszcza komputera. Nie dodawaj CDN ani usług sieciowych.

## Uruchamianie
- `python3 server.py` albo dwuklik na `start.command` → serwer na `http://127.0.0.1:8000/`, otwiera Chrome.
- `server.py` jest potrzebny (a nie `python3 -m http.server`), bo Python 3.9 z macOS nie zna typu MIME `.mjs`; serwer wyłącza też cache.
- Kamera wymaga „bezpiecznego kontekstu” – działa na localhost/127.0.0.1, nie z `file://`.

## Struktura
- `index.html` – warstwy: `<video id="camera">` (tło, lustro przez CSS `scaleX(-1)`), `#game` (przezroczysty canvas Phasera).
- `src/config.js` – **wszystkie** parametry do strojenia. Rozmiary jako ułamek wysokości ekranu gry.
- `src/main.js` – start: kamera + model równolegle, potem `Phaser.Game`.
- `src/camera.js` – `getUserMedia`, `stop()` wyłącza kamerę.
- `src/tracking/poseTracker.js` – MediaPipe, `detect()` zwraca punkty w pikselach gry, już zlustrzone (`x = (1 - x) * width`).
- `src/tracking/body.js` – z 33 punktów: dłonie (średnia nadgarstek/palec wskazujący/mały palec), `headY`, `torso`, progi `highY`/`lowY`, strefa dłoni `high|low|normal`.
- `src/tracking/players.js` – `PlayerTracker`: dopasowanie osób między klatkami + wybór gracza (najniższa głowa, z opóźnieniem zmiany). `players.count` gotowe na 2 graczy.
- `src/debug/debugOverlay.js` – tryb debug.
- `src/scenes/` – sceny Phasera. `PreviewScene` = podgląd wyglądu (`preview.html`, klawisze 1/2/K/F, parametry `?kamera=0&strona=2`).
- `src/characters/rigs.js` – wygląd postaci z kształtów; każda zwraca te same części (body, eyesOpen/Closed, mouthIdle/Open, armLeft/Right + armLength, armAngles, bob, sleepFrom). `Character.js` – animacje (talk, wave, demoPop, celebrate, sleep/wake, moveTo) jako Promise. Podmiana postaci = nowa funkcja w rigs.js.
- `src/art/bubbles.js` (bańka, ostatnia bańka, efekt pęknięcia), `src/art/hourglass.js` (klepsydra: setProgress, fadeTopColor, flip).
- `style.css` – wspólne style `index.html` i `preview.html`.
- `docs/scenariusz.md` (kwestie postaci, nazwy plików głosu), `docs/dzwieki.md` (dźwięki gry). Audio: `audio/glos/`, `audio/gra/`.
- Podgląd bez okna do weryfikacji: headless Chrome z `--screenshot`, zrzuty do `.screens/` (w .gitignore).

## Zasady kodu
- Świat gry = wymiary obrazu z kamery; Phaser `Scale.FIT` + wideo `object-fit: contain` → punkty ciała i tło się pokrywają.
- Trafienia liczy się tylko dłońmi gracza (`PlayerTracker.players[].body.palms`).
- Zero tekstu dla dziecka. Tekst tylko w trybie debug i komunikatach błędów dla rodzica.
- Klawisze: `D` debug, `F` pełny ekran. (Krok 3: skróty debug do poziomów/przerwy/końca, ukryty skrót restartu.)
- Komentarze w kodzie po polsku, zwięzłe.
- Dźwięk w przeglądarce wymaga gestu użytkownika – start sesji z dźwiękiem musi nastąpić po kliknięciu/klawiszu rodzica.

## Weryfikacja
- Brak testów automatycznych. Po zmianie: uruchom serwer, otwórz stronę, sprawdź konsolę (`[Bańki] tracking gotowy (GPU)`), tryb debug.
