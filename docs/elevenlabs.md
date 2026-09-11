# Kluska w ElevenLabs – instrukcja krok po kroku

W ElevenLabs zrobisz dwie rzeczy:
1. **Głos Kluski:** 33 nagrania (34, jeśli dodasz `ostatnia_banka`) → folder `audio/glos/`.
2. **Muzykę w tle:** 1 plik → folder `audio/gra/muzyka.mp3`.

Pozostałe dźwięki gry pochodzą z freesound.org, patrz [dzwieki.md](dzwieki.md).

> Nazwy przycisków w ElevenLabs czasem się zmieniają. Jeśli czegoś nie widzisz dokładnie pod tą nazwą, szukaj podobnej.
> Na darmowym planie nagrań i muzyki można używać tylko niekomercyjnie – do domowej gry to wystarcza. Całość to ok. 1 500 znaków tekstu, więc nawet z kilkoma podejściami do każdej kwestii mieścisz się w darmowym limicie.

---

## Krok 1. Zaprojektuj głos Kluski (Voice Design)

Gdzie: **Voices → Create a voice (lub „+ Add voice”) → Voice Design**.

### Opis głosu (wklej po angielsku – tak działa najlepiej)
```
Native Polish. Female, young adult voicing a small cartoon creature. Perfect audio quality. Persona: gentle, cuddly plush creature. Emotion: warm, cheerful, calm. Soft, rounded, slightly high-pitched voice with a smile in it, never squeaky or shrill. Speaks slowly and very clearly, like a kind preschool teacher talking to a three-year-old.
```

Wariant zapasowy, jeśli pierwszy brzmi „za dorośle”:
```
Native Polish. Youthful, gender-neutral voice of a small plush toy creature. Perfect audio quality. Persona: shy, friendly bunny-like creature. Emotion: tender, playful, cozy. Light, breathy, rounded timbre, gentle and unhurried pace, clear Polish pronunciation, no accent.
```

### Tekst próbny (wklej po polsku – dłuższy daje stabilniejszy głos)
```
Cześć! Jestem Kluska. Pobawimy się bańkami? Patrz, jak to robię! Dotykam bańki rączką i... pyk! Ale wysoko! Pięknie się ruszasz. Teraz ty, dasz radę! Oj, chce mi się spać. Idę już spać. Pa, pa! Dobranoc!
```

### Jak wybrać
- Ustawienia zostaw domyślne (Guidance Scale i Loudness w środku).
- ElevenLabs pokaże 3 propozycje. Zwróć uwagę na trzy rzeczy:
  - **czysty polski** bez obcego akcentu (dobry test to „przesypie”, „rączką”, „Kluska”);
  - **ciepło bez piszczenia**;
  - **spokojne tempo**.
- Jeśli żadna nie pasuje, kliknij „Regenerate” albo lekko zmień opis, np. „lower pitch” (niższy głos) lub „slower” (wolniej).
- Zapisz wybrany głos pod nazwą **Kluska**.

---

## Krok 2. Ustawienia generowania mowy (Text to Speech)

Gdzie: **Text to Speech**, jako głos wybierz **Kluska**.

| Ustawienie | Wartość | Po co |
|---|---|---|
| Model | **Eleven v3** | rozumie wskazówki w nawiasach, np. `[excited]`, `[giggles]` |
| Stability | **Natural** | jeśli kwestie brzmią płasko → **Creative**; jeśli pojawiają się dziwne dźwięki → **Robust** |
| Speed (jeśli jest suwak) | ok. **0.9** | trochę wolniej, dla 3-latka |
| Format pobierania | **MP3, 44.1 kHz** (domyślny) | |

Zasady:
- **Jedna kwestia = jedno generowanie = jeden plik.**
- Każdą kwestię wygeneruj 2–3 razy i wybierz najlepszą wersję: poprawny akcent, bez trzasków, bez długiej ciszy na końcu.
- **Nie zmieniaj głosu ani ustawień w trakcie.** Wszystkie kwestie mają brzmieć jak ta sama postać.
- Słowa w nawiasach kwadratowych to wskazówki dla modelu, a nie tekst do przeczytania. Wklejaj je razem z tekstem.
- Jeśli v3 źle wymawia polskie słowa, przełącz model na **Eleven Multilingual v2** (bardzo dobry polski). Wtedy **usuń nawiasy** i emocję nadawaj interpunkcją (`!`, `…`).

---

## Krok 3. Teksty do wklejenia

Kolumna „Tekst do wklejenia” zawiera dokładnie to, co wklejasz do ElevenLabs.

### Na ekranie
| Plik | Tekst do wklejenia |
|---|---|
| `powitanie` | `[cheerfully] Cześć! Jestem Kluska. Pobawimy się bańkami?` |
| `pokaz` | `[excited] Patrz, jak to robię!` |
| `teraz_ty` | `[warmly] Teraz ty! Dotknij bańki rączką.` |
| `czekanie_1` | `[encouragingly] Sięgnij do bańki!` |
| `czekanie_2` | `[gently] Dotknij jej rączką!` |
| `pochwala_start` | `[excited] Brawo! Pięknie sięgasz!` |
| `teraz_banki` | `[cheerfully] Teraz polecą bańki!` |
| `wroce` | `[warmly] Wrócę, gdy piasek się przesypie.` |
| `docenienie_1` | `[warmly] Pięknie się ruszasz!` |
| `docenienie_2` | `[happy] Ale ładnie tańczysz z bańkami!` |
| `docenienie_3` | `[warmly] Widzę, jak się starasz!` |
| `docenienie_4` | `[cheerfully] Ręce i nogi pracują!` |
| `zapowiedz_srednia` | `[mischievously] Teraz bańki polecą szybciej!` |
| `zapowiedz_trudna` | `[calmly] To ostatnia zabawa. [cheerfully] Baniek będzie więcej!` |
| `pozegnanie_1` | `[happy] Ale była zabawa! [warmly] Pięknie się dziś ruszaliśmy.` |
| `pozegnanie_2` | `[tired] Oj… chce mi się spać.` |
| `pozegnanie_3` | `[sleepy] Idę już spać. [softly] Pomachasz mi na pa, pa?` |
| `pozegnanie_4` | `[softly] Pa, pa! [sleepy] Dobranoc!` |

### Zza kadru (gra sama je ściszy)
| Plik | Tekst do wklejenia |
|---|---|
| `wysoko_1` | `[excited] Ale wysoko!` |
| `wysoko_2` | `[cheerfully] Hop, do góry!` |
| `wysoko_3` | `[amazed] Aż do nieba!` |
| `nisko_1` | `[playfully] Hop, nisko!` |
| `nisko_2` | `[excited] Ale nisko!` |
| `nisko_3` | `[surprised] Aż przy podłodze!` |
| `zacheta_1` | `[encouragingly] Łap bańkę rączką!` |
| `zacheta_2` | `[gently] Spróbuj jeszcze raz!` |
| `zacheta_3` | `[warmly] Dasz radę!` |

Opcjonalnie (jeśli zdecydujesz się na tę kwestię):
| Plik | Tekst do wklejenia |
|---|---|
| `ostatnia_banka` | `[amazed] Ojej! Wielka bańka!` |

### Dźwięki bez słów (tym samym głosem)
| Plik | Tekst do wklejenia | Uwagi |
|---|---|---|
| `smiech_1` | `[giggles] Hihihi!` | krótki chichot, 1–2 s |
| `smiech_2` | `[laughs softly] Hahaha!` | |
| `juhu_1` | `[excited] Juhuuu!` | ok. 1 s |
| `juhu_2` | `[happy] Ju-hu!` | |
| `ziewanie` | `[yawns] Aaaaach…` | 2–3 s. Jeśli nie brzmi jak ziewnięcie, patrz niżej |
| `chrapanie` | `[snoring] Chrrr… fiuuu…` | 3–4 s, jeden oddech. Jeśli nie wyjdzie, patrz niżej |

**Plan B dla ziewania i chrapania: generator efektów (Sound Effects).**
Gdzie: **Sound Effects**. Czas ustaw ręcznie, a „Prompt influence” wysoko.
- `ziewanie` (2,5 s):
  ```
  Cute small cartoon creature yawning softly, sleepy and gentle, one short yawn, no music
  ```
- `chrapanie` (4 s):
  ```
  Cute small cartoon creature snoring softly while asleep, one slow breath in with a tiny snore and a soft whistling breath out, quiet and calm, no music
  ```

---

## Krok 4. Pobieranie i nazywanie plików

1. Przy wybranej wersji kliknij **Download** (MP3).
2. Zmień nazwę pliku **dokładnie** na nazwę z tabeli i dopisz `.mp3`, np. `powitanie.mp3`, `wysoko_2.mp3`. Małe litery, bez polskich znaków, z podkreślnikiem.
3. Włóż plik do folderu `BubblePoppingGame/audio/glos/` (folder już czeka).
4. Nie musisz robić wszystkiego naraz. Brakujące pliki gra zastąpi tymczasowymi dźwiękami.
5. Daj mi znać, gdy pliki będą na miejscu. Sprawdzę, czy niczego nie brakuje, i wyślę je do prywatnego repozytorium.

Lista kontrolna (33 pliki):
`powitanie, pokaz, teraz_ty, czekanie_1, czekanie_2, pochwala_start, teraz_banki, wroce, docenienie_1–4, zapowiedz_srednia, zapowiedz_trudna, pozegnanie_1–4, wysoko_1–3, nisko_1–3, zacheta_1–3, smiech_1–2, juhu_1–2, ziewanie, chrapanie` (+ opcjonalnie `ostatnia_banka`).

---

## Krok 5. Muzyka w tle (Eleven Music)

Gdzie: **Music**. Długość ustaw na **2 minuty** (albo najdłuższą dostępną). Muzyka będzie się zapętlać, a gra łagodnie skleja koniec z początkiem.

### Prompt – wariant A (spokojna, ale żywa – polecam)
```
Instrumental only. Gentle, warm background music for a calm children's movement game. 92 BPM, C major, steady and unchanging groove. Soft marimba and music box melody over light acoustic guitar picking and a warm pad. No drums, no vocals, no build-ups, no drops, no crescendo, no fanfare. Same calm energy and volume from start to finish, no intro and no outro, seamlessly loopable.
```

### Prompt – wariant B (łagodniejsza)
```
Instrumental only. Soft, cozy background music for toddlers playing with soap bubbles. 84 BPM, F major, constant gentle pulse. Kalimba, celesta and pizzicato strings with a soft felt piano. No drums, no vocals, no build-ups, no sudden changes, no fanfare. Even dynamics and volume throughout, no intro, no fade-out, loopable.
```

### Jak wybrać
- Wygeneruj po 2–3 wersje każdego wariantu.
- Wybierz tę, która **od początku do końca brzmi tak samo**: bez narastania, bez wyciszenia na końcu, bez nagłych zmian.
- Nie może usypiać. W trakcie gry dziecko ma się ruszać, a senność pojawia się dopiero w pożegnaniu Kluski.
- Pobierz jako MP3, nazwij `muzyka.mp3` i włóż do `BubblePoppingGame/audio/gra/`.
