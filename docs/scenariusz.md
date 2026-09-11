# Scenariusz kwestii postaci

**Status: zaakceptowany.** Postać: **Kluska**. Nagrania powstają w ElevenLabs – instrukcja: [elevenlabs.md](elevenlabs.md).

## Zasady
- Zdania mają 3–5 słów, a jedno nagranie to 1–2 zdania.
- Wszystkie formy są neutralne: bez „zmęczony/zmęczona” i bez „zrobiłeś/zrobiłaś”. Dzięki temu scenariusz pasuje do każdej postaci i każdego dziecka.
- Postać docenia ruch i wysiłek, **nigdy liczbę baniek**.
- Pliki wkładasz do `audio/glos/`. Nazwy są jak w tabelach, rozszerzenie `.mp3` (z ElevenLabs), ale `.m4a` i `.wav` też działają.
- Jeśli kwestia ma kilka wariantów (`_1`, `_2`…), gra losuje jeden z nich i nigdy nie puszcza tego samego dwa razy z rzędu.

---

## Na ekranie (normalna głośność)

### 1. Powitanie
| Plik | Tekst | Kiedy |
| --- | --- | --- |
| `powitanie` | „Cześć! Jestem Kluska.” „Pobawimy się bańkami?” | postać wchodzi i staje obok dziecka |
| `pokaz` | „Patrz, jak to robię!” | przed pokazem: postać sięga ręką i przebija swoją małą bańkę |
| `teraz_ty` | „Teraz ty! Dotknij bańki rączką.” | pojawia się nieruchoma bańka powitalna |
| `czekanie_1` | „Sięgnij do bańki!” | co ok. 8 s, dopóki dziecko nie przebije bańki powitalnej |
| `czekanie_2` | „Dotknij jej rączką!” | jw. |
| `pochwala_start` | „Brawo! Pięknie sięgasz!” | po przebiciu bańki powitalnej (+ `juhu`) |
| `teraz_banki` | „Teraz polecą bańki!” | zaraz po pochwale |
| `wroce` | „Wrócę, gdy piasek się przesypie.” | postać wskazuje klepsydrę i wychodzi (ta sama kwestia także w przerwach) |

### 2. Przerwy między poziomami
Kolejność: docenienie → zapowiedź → `wroce` → postać wychodzi → klepsydra się obraca.

| Plik | Tekst | Kiedy |
|---|---|---|
| `docenienie_1` | „Pięknie się ruszasz!” | losowo w przerwie (w drugiej przerwie inny wariant niż w pierwszej) |
| `docenienie_2` | „Ale ładnie tańczysz z bańkami!” | jw. |
| `docenienie_3` | „Widzę, jak się starasz!” | jw. |
| `docenienie_4` | „Ręce i nogi pracują!” | jw. |
| `zapowiedz_srednia` | „Teraz bańki polecą szybciej!” | przerwa 1 (przed poziomem średnim) |
| `zapowiedz_trudna` | „To ostatnia zabawa.” „Baniek będzie więcej!” | przerwa 2 (przed poziomem trudnym) |

### 3. Pożegnanie
| Plik | Tekst | Kiedy |
|---|---|---|
| `pozegnanie_1` | „Ale była zabawa!” „Pięknie się dziś ruszaliśmy.” | postać wchodzi po ostatniej bańce |
| `pozegnanie_2` | „Oj, chce mi się spać.” | zaraz po dźwięku `ziewanie` |
| `pozegnanie_3` | „Idę już spać.” „Pomachasz mi na pa, pa?” | postać zaczyna machać |
| `pozegnanie_4` | „Pa, pa! Dobranoc!” | gdy dziecko odmacha albo po ok. 5 s; potem postać zasypia (`chrapanie`) |

---

## Zza kadru, w trakcie poziomów (ciszej)
Między kwestiami zawsze mija co najmniej 4 s. Zwykłe trafienie nie ma żadnej kwestii, słychać tylko pęknięcie.

| Plik | Tekst | Kiedy |
|---|---|---|
| `wysoko_1` | „Ale wysoko!” | trafienie dłonią **nad głową** |
| `wysoko_2` | „Hop, do góry!” | jw. |
| `wysoko_3` | „Aż do nieba!” | jw. |
| `nisko_1` | „Hop, nisko!” | trafienie dłonią **nisko przy podłodze** |
| `nisko_2` | „Ale nisko!” | jw. |
| `nisko_3` | „Aż przy podłodze!” | jw. |
| `zacheta_1` | „Łap bańkę rączką!” | 3 bańki z rzędu wyleciały nietrafione |
| `zacheta_2` | „Spróbuj jeszcze raz!” | jw. |
| `zacheta_3` | „Dasz radę!” | jw. |

Przy trafieniach wysoko/nisko gra od czasu do czasu zamiast słów puszcza `smiech` albo `juhu`.

### Propozycja do decyzji
| Plik | Tekst | Kiedy |
|---|---|---|
| `ostatnia_banka` | „Ojej! Wielka bańka!” | wlatuje ostatnia bańka. Pomaga dziecku zauważyć, że to coś wyjątkowego. Brief tego nie przewidywał, więc decyzja należy do Ciebie. |

---

## Dźwięki niewerbalne postaci (tym samym głosem)
| Plik | Co | Kiedy | Długość |
|---|---|---|---|
| `smiech_1`, `smiech_2` | krótki, ciepły śmiech | czasem przy trafieniu wysoko/nisko | 1–2 s |
| `juhu_1`, `juhu_2` | „juhu!” | po bańce powitalnej, przy wejściu w przerwie, czasem przy trafieniu wysoko/nisko | ok. 1 s |
| `ziewanie` | ziewnięcie | pożegnanie, przed `pozegnanie_2` | 2–3 s |
| `chrapanie` | spokojny wdech i wydech z cichym chrapnięciem | ekran końcowy, w pętli, kilka razy, potem cisza | 3–4 s (jeden oddech) |

**Razem: 33 nagrania głosu** (34 z propozycją `ostatnia_banka`).

---

## Jak nagrywać
Dokładne teksty do wklejenia, ustawienia i kolejność pracy: [elevenlabs.md](elevenlabs.md).
Zza kadru nagrywa się tak samo jak na ekranie – grę ściszy kod.
