# Jak wznowić pracę nad grą „Bańki”

Stan na **14.09.2026**. Wszystko jest zapisane w prywatnym repozytorium: https://github.com/halbrytm/BubblePoppingGame

---

## 1. Szybki start (5 minut)

1. **Zapisz feedback z testów** w [feedback-testy.md](feedback-testy.md), jeśli jeszcze tego nie zrobiłeś. To najważniejsza rzecz do zrobienia przed kolejną sesją.
2. Otwórz aplikację **Terminal** i wpisz:
   ```
   cd ~/Documents/BubblePoppingGame
   claude
   ```
3. Wklej ten prompt:
   ```
   Wznawiamy pracę nad grą „Bańki”. Przeczytaj docs/wznowienie.md, GAME.md
   i docs/feedback-testy.md (mój feedback z testów na dziecku).
   Streść krótko, co zrozumiałeś z feedbacku, i zaproponuj plan poprawek
   w kolejności ważności. Zanim zaczniesz zmieniać kod, poczekaj na moją akceptację.
   ```

Alternatywa: `claude --continue` w tym folderze wznawia poprzednią rozmowę razem z całą historią. Nowa sesja z promptem powyżej też wystarczy, bo wszystko ważne jest zapisane w plikach.

---

## 2. Gdzie jesteśmy

| Etap | Stan |
|---|---|
| Krok 1: kamera + tracking + debug | ✅ zrobione, działa |
| Prywatne repozytorium GitHub | ✅ zrobione |
| Krok 2: postać, bańki, klepsydra, scenariusz, lista dźwięków | ✅ zatwierdzone (Kluska, ciemniejsze kolory baniek) |
| Krok 3: mechanika baniek, poziomy, pełna sesja | ✅ zrobione, test na dorosłym udany |
| Poprawki po teście na dorosłym (12.09) | ✅ większa Kluska obok dziecka, bańki wymuszają ruch, większa klepsydra |
| **Test na dziecku** | ✅ wykonany – **feedback do zapisania** |
| **Poprawki po teście na dziecku** | ⏳ następny krok |
| Krok 4: prawdziwe dźwięki (ElevenLabs + freesound) | ⏳ czeka na pliki |

### Co już działa
- Pełna sesja (ok. 6 min): powitanie z pokazem i bańką powitalną → 3 poziomy (1,5 min każdy) z przerwami → ostatnia bańka → pożegnanie z machaniem → Kluska śpi, kamera się wyłącza.
- Tracking wybiera dziecko (osobę z najniżej położoną głową), trafia tylko dłoń.
- Bańki lecą obok dziecka, tak żeby trzeba było się ruszyć: na wysokości tułowia pionowo, wysoko i nisko w poprzek ekranu.
- Tymczasowe dźwięki: głos Kluski to syntezator Zosia z macOS, pozostałe dźwięki i muzyka są generowane w kodzie.

### Czego jeszcze nie sprawdziliśmy na żywo
- Czy Kluska staje obok dziecka i go nie zasłania (sprawdzone tylko w kodzie).
- Czy gra wykrywa machanie dziecka na pożegnanie.
- Wybór gracza, gdy rodzic stoi w kadrze.
- Tracking w słabym, wieczornym świetle.

Część z tego mogła wyjść w teście na dziecku, więc warto dopisać to w feedbacku.

---

## 3. Następne kroki (w kolejności)

1. **Feedback z testu na dziecku** → plan poprawek → poprawki → kolejny test.
2. **Krok 4: dźwięki.**
   - Nagrania głosu Kluski w ElevenLabs: 34 pliki. Instrukcja i gotowe teksty w [elevenlabs.md](elevenlabs.md).
   - Muzyka w ElevenLabs: 1 plik, prompty też w [elevenlabs.md](elevenlabs.md).
   - 4 dźwięki gry z freesound.org, frazy do wyszukania w [dzwieki.md](dzwieki.md).
   - Pliki wrzucasz do `audio/glos/` i `audio/gra/` pod nazwami z tabel. **Gra wykrywa je sama**, bez zmian w kodzie. W trybie debug widać, ile plików wczytała.
   - Potem z Claude: sprawdzenie nazw, wyrównanie głośności i ewentualne podwyższenie tonu głosu (`voice.pitch`).
3. **Sprawdzenie kryteriów sukcesu PoC** (z GAME.md):
   1. Tracking wykrywa dziecko w salonie.
   2. Dziecko rozumie grę po jednym pokazie.
   3. Dziecko przyjmuje koniec bez buntu i chętnie wraca następnego dnia.

Pomysły na później (menu, kolejne gry, dwóch graczy…) są w GAME.md i czekają na koniec PoC.

---

## 4. Ściąga: uruchamianie i klawisze

- **Gra:** dwuklik na `start.command`, potem **spacja** (albo kliknięcie kółka), **F** włącza pełny ekran.
- **Podgląd wyglądu:** dwuklik na `podglad.command`.
- **Wyłączenie:** zamknij okno Terminala, które otworzyło się przy starcie.

| Klawisz | Działanie |
|---|---|
| Spacja | start sesji |
| F | pełny ekran |
| D | tryb debug: szkielet, hitboxy, strefa baniek, etap, czas |
| Shift+N | nowa sesja (ukryty skrót rodzica) |
| 1 / 2 / 3 | przejście do poziomu (tylko w debugu) |
| P | przerwa (tylko w debugu) |
| K | ostatnia bańka (tylko w debugu) |
| O | pożegnanie (tylko w debugu) |

---

## 5. Najczęstsze ustawienia – `src/config.js`

Po zmianie zapisz plik i odśwież stronę (Cmd+R).

| Co chcesz zmienić | Ustawienie |
|---|---|
| Długość poziomów | `levels[].durationMs` (90000 = 1,5 min) |
| Prędkość baniek | `levels[].speed` |
| Ile baniek naraz | `levels[].concurrent` |
| Wielkość baniek | `bubbles.sizes`, `welcomeSize`, `finalSize` |
| Tolerancja trafienia | `bubbles.hitboxScale`, `hands.palmRadius` |
| Jak daleko od dziecka lecą bańki | `field.reach.minOffset` (najbliżej), `field.reach.stepSide` (najdalej) |
| Jak często w stronę wolnego miejsca | `field.reach.awaySideChance` |
| Jak często bańki lecą pionowo | `field.verticalChance` |
| Kiedy dłoń jest „wysoko” / „nisko” | `reach.highMargin`, `reach.lowMargin` |
| Wielkość Kluski i odległość od dziecka | `character.size`, `character.standGapTorso` |
| Klepsydra | `hourglass.height`, `x`, `y`, `finalColor` |
| Czas na ostatnią bańkę | `bubbles.finalBubble.timeoutMs` |
| Czas czekania na machanie | `farewell.waveTimeoutMs` |
| Głośność muzyki / głosu zza kadru | `audio.musicVolume`, `voice.offScreenVolume` |
| Odstęp między kwestiami zza kadru | `voice.minGapMs` |

---

## 6. Mapa dokumentów

| Plik | Co zawiera |
|---|---|
| `GAME.md` | wizja, zasady, przebieg sesji, decyzje, plan, pomysły na później |
| `CLAUDE.md` | instrukcje techniczne dla Claude (struktura kodu, zasady) |
| `docs/wznowienie.md` | ten plik |
| `docs/feedback-testy.md` | Twoje notatki z testów |
| `docs/scenariusz.md` | zatwierdzone kwestie Kluski i nazwy plików |
| `docs/elevenlabs.md` | prompty i instrukcja do nagrań i muzyki |
| `docs/dzwieki.md` | lista dźwięków gry i wyszukiwanie na freesound.org |

## 7. Praca na innym komputerze
Wszystko jest na GitHubie. Na nowym Macu wystarczy zainstalować GitHub CLI, zalogować się (`gh auth login`) i pobrać projekt:
```
gh repo clone halbrytm/BubblePoppingGame
```
