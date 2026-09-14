# Bańki – gra ruchowa dla dzieci 3–4 lata

## Wizja
Gra sterowana ruchem ciała przez kamerkę MacBooka. Dziecko widzi siebie na ekranie jak w lustrze i przebija dłońmi lecące bańki. Gospodarzem sesji jest prosta, sympatyczna postać, która wita dziecko, pokazuje ruch, chwali wysiłek i na koniec żegna się na sen.

## Dlaczego ta gra
Gra jest alternatywą dla oglądania bajek: czas przed ekranem zamienia się w ruch. **Nie może wciągać.** Koniec ogłasza gra, a nie rodzic – i to jest wbudowane od pierwszej wersji.

## Kryteria sukcesu (proof of concept)
1. Tracking wykrywa dziecko w naszym salonie.
2. Dziecko rozumie grę po jednym pokazie.
3. Dziecko przyjmuje koniec bez buntu i chętnie wraca następnego dnia.

Poza zakresem PoC: menu dla dziecka, kolejne gry, wybór postaci, ustawienia dla rodzica.

## Przebieg sesji (zawsze taki sam, ok. 6 min)
1. **Powitanie** – postać wita dziecko i pokazuje ruch przebijania. Pojawia się nieruchoma bańka powitalna w zasięgu rąk i czeka na przebicie. Postać chwali, zapowiada powrót, „kiedy piasek w klepsydrze się przesypie”, i wychodzi.
2. **Poziom prosty** – klepsydra odmierza czas poziomu.
3. **Przerwa** – nowe bańki przestają się pojawiać, te na ekranie odlatują. Postać wchodzi, docenia dziecko, zapowiada szybsze bańki, wychodzi. Klepsydra się obraca.
4. **Poziom średni**.
5. **Przerwa** jak w p. 3; postać zapowiada, że to ostatnia zabawa i baniek będzie więcej.
6. **Poziom trudny** – bez wyciszenia, pełne tempo do końca. Ostatnia porcja piasku zmienia kolor (widać zbliżający się koniec), ale prędkość i liczba baniek się nie zmieniają.
7. **Ostatnia bańka** – największa, wyjątkowa, z własnym dźwiękiem, leci powoli. Nietrafiona wlatuje ponownie. Po przebiciu wraca postać. Jeśli nie zostanie przebita w ok. 30 s, odlatuje, a postać i tak wraca.
8. **Pożegnanie** – kilka zdań: docenienie zabawy, zmęczenie/senność, pożegnanie na sen. Postać macha, dziecko odmachuje → koniec. Jeśli machania nie widać, gra i tak kończy się po kilku sekundach.
9. **Ekran końcowy** – postać śpi, kamera się wyłącza.

## Zasady końca gry (priorytet)
- Czas sesji jest stały; rodzic na razie niczego nie ustawia.
- Upływ czasu pokazuje tylko klepsydra, bez cyfr.
- Ekran końcowy nie ma przycisku „jeszcze raz”; ponowny start tylko ukrytym skrótem klawiszowym dla rodzica.
- Bez losowych nagród, serii dni, odblokowań i cliffhangerów.

## Mechanika baniek
- Bańka wlatuje z losowej krawędzi i leci na przeciwległą stronę, z lekkim falowaniem.
- Tory przebiegają przez zasięg rąk dziecka, na różnych wysokościach (sięganie w górę i kucanie).
- Trzy wielkości w losowych, miękkich kolorach; najmniejsza wciąż łatwa do trafienia dla 3-latka.
- Liczy się tylko trafienie **dłonią** (nie głową, łokciem ani tułowiem).
- Hitbox bańki nieco większy niż jej obraz (wybacza niedokładność trackingu).
- Trafienie: pęknięcie + efekt + dźwięk. Nietrafiona wylatuje po przeciwnej stronie, potem pojawia się kolejna.
- Bez punktów i przegrywania.
- Teraz jeden gracz, architektura gotowa na dwóch.
- Wszystkie parametry w jednym pliku: `src/config.js`.

## Poziomy (każdy 1,5 min)
- **Prosty** – jedna bańka naraz, powoli.
- **Średni** – jedna bańka naraz, szybciej.
- **Trudny** – 2–3 bańki naraz, prędkość pomiędzy prostym a średnim.

## Postać – gospodarz sesji
- Oryginalna, prosta, z kilku kształtów; łatwa do podmiany (np. na rysunek dziecka).
- Na ekranie: powitanie, przerwy, pożegnanie. W trakcie poziomów poza ekranem, reaguje tylko głosem zza kadru.
- Nie puszcza baniek.

## Głos i dźwięki
- Postać mówi po polsku krótkimi zdaniami (3–5 słów), tym samym głosem na ekranie i zza kadru.
- Docenienie dotyczy ruchu i wysiłku („Pięknie się ruszasz!”), **nigdy liczby baniek**.
- Zza kadru w trakcie poziomów (ciszej niż na ekranie):
  - radość tylko przy trafieniach wymagających ruchu: dłoń **nad głową** albo **nisko przy podłodze**, mierzone względem ciała dziecka („Ale wysoko!”, „Hop, nisko!”) – stała reguła, nie losowo;
  - zachęta, gdy kilka baniek z rzędu wyleci nietrafionych;
  - kilka wariantów każdej kwestii, bez powtórzeń dwa razy z rzędu, min. kilka sekund odstępu.
- Zwykłe trafienie: sam dźwięk pęknięcia, bez głosu.
- Dźwięki niewerbalne postaci: śmiech, „juhu”, ziewanie, chrapanie.
- Dźwięki gry: pęknięcie (ton zależny od wielkości, z lekką zmiennością), ostatnia bańka, obrót klepsydry, spokojna muzyka w tle – bez zmiany tempa i głośności do końca.
- Wszystko z plików audio (nagrania dostarcza rodzic); do tego czasu dźwięki tymczasowe generowane w kodzie.
- Możliwość lekkiego podwyższenia tonu nagrań głosu.
- Wszystko łagodne, bez fanfar.

## Zasady dla dziecka 3–4 lata
- Zero tekstu – instrukcje przez postać, głos i animację.
- Tło: lustrzany obraz z kamery.
- Spokojna estetyka: miękkie kolory i dźwięki, bez migania i fanfar.
- Obraz z kamery nie opuszcza komputera.

## Kogo śledzi gra, gdy w kadrze jest też rodzic (decyzja z kroku 1)
Graczem jest osoba, której **głowa jest najniżej w kadrze**. Kamera laptopa stoi mniej więcej na wysokości głowy dziecka, a głowa dorosłego jest wyżej – więc działa to niezależnie od tego, kto stoi bliżej. Żeby gra nie przeskakiwała, gdy rodzic na chwilę kucnie, zmiana gracza następuje dopiero po ok. 1,5 s. Tylko dłonie gracza przebijają bańki. *Do potwierdzenia testem w salonie.*

## Decyzje z kroku 2
- **Postać: Kluska** – miękki, miętowy stworek z długimi uszkami. Przedstawia się imieniem.
- **Kolory baniek:** bez żółci i pomarańczy (na naszym tle ich nie widać) – niebieskie, fiolety, czerwienie, raczej ciemniejsze.
- **Wielkości baniek:** do sprawdzenia na dzieciach (strojenie w `src/config.js`).
- **Klepsydra:** prawy górny róg, piasek złoty, ostatnia porcja różowa – na razie OK.
- **Scenariusz:** `docs/scenariusz.md` (zaakceptowany przez rodzica).
- **Głos i muzyka:** generowane w ElevenLabs (`docs/elevenlabs.md`), pozostałe dźwięki z freesound.org (`docs/dzwieki.md`).

## Decyzje po teście na dorosłym (12.09.2026)
- **Bańki mają aktywizować do ruchu:** tor omija środek ciała dziecka o co najmniej ok. jedną długość tułowia, częściej w stronę, gdzie jest więcej miejsca. Na wysokości tułowia bańki lecą pionowo (obok dziecka), bo poziome wpadały prosto w ręce stojącego nieruchomo gracza. Wysoko i nisko mogą lecieć w poprzek ekranu – tam i tak trzeba sięgnąć albo kucnąć.
- **Kluska przy powitaniu:** większa, staje obok dziecka (po stronie, gdzie jest więcej miejsca), ma duże rączki, a bańka pokazowa jest tak duża jak powitalna.
- **Klepsydra:** 1,5 razy większa.

## Plan pracy
- [x] GAME.md, CLAUDE.md, repozytorium git
- [x] Krok 1: kamera + szkielet w trybie debug
- [x] Podłączenie prywatnego repozytorium na GitHubie
- [x] Krok 2: 3 propozycje postaci, wygląd baniek i klepsydry, scenariusz kwestii, lista dźwięków → wybór i akceptacja
- [x] Krok 3: mechanika baniek, poziomy, pełny przebieg sesji (dźwięki tymczasowe)
- [x] Poprawki po teście na dorosłym (12.09.2026)
- [x] Test na dziecku – feedback do zapisania w `docs/feedback-testy.md`
- [ ] Poprawki po teście na dziecku ← **następny krok** (sesja wstrzymana 14.09.2026, patrz `docs/wznowienie.md`)
- [ ] Krok 4: podmiana dźwięków na dostarczone pliki (ElevenLabs + freesound)
- [ ] Sprawdzenie kryteriów sukcesu PoC

## Pomysły na później (nie budujemy w PoC)
- Menu dla dziecka, kolejne gry.
- Wybór postaci; postać z rysunku dziecka.
- Ustawienia dla rodzica (np. długość sesji).
- Tryb dla dwóch graczy (np. rodzeństwo).
