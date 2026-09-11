# Lista dźwięków

Wszystkie dźwięki mają być łagodne, bez fanfar. Do czasu, aż dostarczysz pliki, gra używa tymczasowych dźwięków generowanych w kodzie (krok 3). Brakujące pliki też są zastępowane tymczasowymi.

Formaty: `.mp3`, `.wav`, `.m4a` lub `.flac`. Najlepiej, żeby wszystkie pliki miały podobną głośność.

## Głos postaci i muzyka – ElevenLabs
- 33 nagrania głosu Kluski opisane w [scenariusz.md](scenariusz.md), trafiają do `audio/glos/`.
- Muzyka w tle, `audio/gra/muzyka.mp3`.
- Dokładne prompty i instrukcja: [elevenlabs.md](elevenlabs.md).

## Dźwięki gry – freesound.org
Folder: `audio/gra/`.

| Plik | Kiedy się odtwarza | Długość | Czego szukać na freesound.org |
|---|---|---|---|
| `pek` | trafienie w bańkę (także powitalną) | 0,1–0,4 s | `bubble pop`, `soft pop`, `mouth pop`: krótkie, miękkie „pyk”, bez pogłosu i bez „boing”. Wystarczy jeden plik, bo gra sama zmienia wysokość (mała bańka wyżej, duża niżej) z lekką losową różnicą |
| `ostatnia_pojawienie` | wlatuje ostatnia bańka | 1–2 s | `magic chime soft`, `twinkle`, `gentle wind chimes`: delikatny dzwoneczek |
| `ostatnia_pek` | przebicie ostatniej bańki | 1–2 s | `bubble pop chime`, `magic pop`: pęknięcie z ciepłym dzwoneczkiem. Jeśli nie znajdziesz, weź drugi spokojny dzwoneczek, a gra puści go razem z `pek` |
| `klepsydra_obrot` | klepsydra obraca się w przerwie | ok. 1 s | `hourglass`, `sand pour short`, `wooden knock soft`: drewniany stuk albo szelest piasku |

### Jak pobierać z freesound.org
1. Załóż darmowe konto, bo bez niego nie da się pobierać.
2. Wpisz frazę z tabeli, a w filtrach po lewej zaznacz licencję **Creative Commons 0** (CC0). Takich dźwięków możesz używać bez żadnych warunków.
3. Odsłuchaj kilka propozycji i wybierz najłagodniejszą.
4. Pobierz, zmień nazwę na tę z tabeli (np. `pek.wav`) i włóż do `audio/gra/`.
5. Jeśli wybierzesz dźwięk z licencją „Attribution” (CC-BY), zapisz autora i link. Dopiszę go do pliku z licencjami.

Plan B: każdy z tych dźwięków można też wygenerować w ElevenLabs (**Sound Effects**), np. `soft cute bubble pop, very short, no reverb`.

## Do decyzji
- **Muzyka na końcu:** gra do samego pożegnania bez zmian tempa i głośności. Wycisza się łagodnie (ok. 3 s) dopiero wtedy, gdy postać zasypia, i na ekranie końcowym słychać tylko chrapanie.
