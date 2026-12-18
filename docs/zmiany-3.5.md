# Bydgoszcz Drive 3.5

## Lot nad Brdą

Wybierz **G → Sokół**, naciśnij szybko **3× Shift** i poczekaj, aż rozsuną się cztery dodatkowe silniki. Na prawym wskaźniku zobaczysz fioletowy trzeci segment i prędkość lotu. Skręć w prawo, wciśnij **A** jeszcze przed puszczeniem **D**, a następnie naciśnij **S**, żeby wyhamować. Zobacz, jak dysze składają się przy powrocie do zawisu. Wysoko nad rzeką naciśnij **F**, żeby otworzyć spadochron.

| Stopień | Co zrobić | Cel w locie poziomym |
| --- | --- | --- |
| Przelot | Trzymaj W | 153 km/h |
| I | Trzymaj W + Shift | 315 km/h |
| II | Naciśnij 2× Shift lub przytrzymaj N | 630 km/h |
| III | Naciśnij 3× Shift | 999 km/h |

Liczą się osobne wciśnięcia dowolnego klawisza Shift z odstępem do 425 ms. Przytrzymanie przycisku i automatyczne powtarzanie przez system nie dodają kolejnych stopni. Po drugim lub trzecim wciśnięciu możesz sterować samymi klawiszami A/D. Żeby przerwać lot z podtrzymanym ciągiem, naciśnij S albo, po zakończeniu serii, jeden raz Shift. Jeżeli trzymasz W, możesz też puścić W. Wznoszenie i zniżanie obsługują Spacja oraz X. Prędkościomierz uwzględnia ruch pionowy. Przy ziemi silniki ograniczają ciąg.

Drugi stopień wysuwa silnik grzbietowy i zapala bursztynowe strumienie z rąk i stóp. Przy trzecim stopniu rozkładają się boczne ramiona z turbinami. W śladzie widać białe rdzenie, błękit, fiolet i iskry. Kąt widzenia kamery rozszerza się wraz z przyspieszeniem. Taki sam pancerz i stan silników zobaczy drugi gracz po otwarciu bieżącego zaproszenia.

## Co obejrzeć na ziemi

Wybierz **G → Zwiedzanie**. Klawisz **I** prowadzi do następnego miejsca, **Shift + I** wraca do poprzedniego. Ruch myszą z wciśniętym przyciskiem lub rozpoczęcie spaceru pozwala wyjść z ustalonego kadru.

- **Mostowa i Stary Port.** Sprawdź spoiny kamienia, krawężniki, kwiaty na moście i narożną kamienicę z wykuszem.
- **Spichrze nad Brdą.** Popatrz na trzy różne szczyty, konstrukcję drewnianą, okiennice i dach. Modele są przestrzenne. [Odniesienia do zdjęć i opisów](../licencje/stare-miasto.md)
- **Stary Rynek.** Przejdź wzdłuż południowej pierzei. Obejrzyj witryny z bliska i powtórz spacer po deszczu. Kierunek światła z nieba, cienie i odbicia reagują na otoczenie.
- **Górzyskowo i Niemcz.** Na Gersona i Kossaka widać płyty balkonowe, osłony, skrzynki z kwiatami i zmiany w roślinności. Porównaj detale przy ziemi z koronami drzew na trasie w Niemczu.
- **Przechodnie i auta.** Z bliska zwróć uwagę na włosy, oczy, powieki, ubrania, odbicia w szybach i deformacje blach po uderzeniu.

Położenie dróg i bryły budynków korzystają m.in. z danych OpenStreetMap. Wybrane zabytki i miejsca mają własne modele, a duża część zabudowy powstaje proceduralnie. Odwzorowanie ma uproszczenia. Źródła skanów powierzchni oraz informacje licencyjne znajdziesz w opisach [nawierzchni](../licencje/nawierzchnie.md), [roślinności](../licencje/rosliny.md) i [poboczy](../licencje/pobocza.md).

## Sterowanie i zgodność

- Symulacja obejmuje osiem częstotliwości od 24 do 165 Hz. Po zmianie kierunku zmienia się od razu wektor prędkości. Przechył sylwetki i kamera podążają za ruchem. Test można powtórzyć poleceniem `node sokolCheck.mjs`.
- Na padzie Xbox wciśnij lewy drążek w trybie pieszym. Przytrzymaj RB dla drugiego stopnia lub RB + X dla trzeciego. W Chrome i WebKit sprawdzono symulowany kontroler z układem Xbox, w tym sygnały do wibracji. Obsługa fizycznego silnika wibracji zależy od urządzenia i przeglądarki.
- Na ekranie dotykowym przytrzymaj wybrany przycisk nitro. Testy układu obejmowały pionowy i poziomy ekran w emulacji przeglądarki.
- W pokoju wraz z gospodarzem może grać do 16 osób. Udostępniaj wyłącznie zaproszenie z panelu **O**. Zachowaj prywatny plik gospodarza u siebie.

## Sprawdzone trasy

Przy szybkim zakręcie nad Brdą zdarzało się uderzyć w niewidoczną przeszkodę ponad dachem. Przyczyną były kolizje w pobliżu narożników. Teraz gra uwzględnia wysokość dachu również w tych miejscach. W powtórce tego samego manewru Sokół zachował 997 km/h w klatce, w której wcześniej zwalniał do 861 km/h.

Polecenie `node foot/clearancecheck.mjs` sprawdza okolicę 70 948 budynków. W 500 002 próbach na wysokości 128 m nad ziemią liczba błędnych kontaktów spadła ze 119 664 do zera. Przy ziemi w obu pomiarach ściana zatrzymywała postać w tych samych 49 116 spośród 49 118 prób. Dwa pozostałe punkty obok narożników były wolne także przed poprawką.

Po zbudowaniu gry uruchom `node perfcheck.cjs suit`, `node perfcheck.cjs foot` lub `node perfcheck.cjs full`. Pomiary wykonano w Chrome 159 na Macu z układem Apple M5, przy 1920 × 1080 i jakości „Wysoka”. Zegar symulacji przesuwał się o 1/60 s w każdej klatce. Odstępy między klatkami odczytano z przeglądarki. Dane dotyczą tej konfiguracji.

| Sceny | Liczba prób × klatki | Średnia |
| --- | --- | --- |
| [Sokół, wszystkie stopnie i zakręt w deszczu](pomiary/3.5.0-suit.json) | 6 × 240 | 60,02 kl./s |
| [Spacer, bieg, woda, spadochron, jetpack i upadek](pomiary/3.5.0-foot.json) | 11 × 202 | 59,96 kl./s |
| [Miasto, lotnisko, most, lot i pogoda](pomiary/3.5.0-full.json) | 8 × 126 | 60,03 kl./s |

Przy 999 km/h gra przygotowuje kolejne fragmenty minimapy z wyprzedzeniem. Ograniczono też pracę nad odległymi odbiciami wody i przygotowano wcześniej materiały potrzebne przy zmianie widoku. W deszczowym zakręcie przy 999 km/h średnia wzrosła z [56,71 kl./s](pomiary/3.5.0-przed-poprawka-suit.json) do 60,03 kl./s. W 95% klatek odstęp między nimi wynosił najwyżej 19,9 ms, wcześniej 26,0 ms.

Polecenie `node sokol/browser.cjs` otwiera plik gry z dopiskiem `#sokol` i korzysta z widocznego prędkościomierza. W Chrome i WebKit sprawdzono naprzemienne użycie obu klawiszy Shift, zmianę kierunku z chwilowo wciśniętymi A i D, hamowanie, przyciski ekranowe oraz przejście z 999 km/h na spadochron. Do drugiego przebiegu użyj `WEBKIT=1 node sokol/browser.cjs` z zainstalowaną przeglądarką WebKit dla bieżącej wersji Playwright.

W teście serwera 16 klientów odebrało łącznie 4320 oczekiwanych aktualizacji pozycji. Sprawdzono także 60 wspólnych przechodniów, osiem par zderzeń, 160 obiektów, start wyścigu i powrót do pokoju po rozłączeniu. W osobnej próbie w dwóch oknach Chrome gość dołączył z zaproszenia, pobrał wydanie 3.5 i przeleciał przez wszystkie trzy stopnie ciągu. Drugi gracz widział zmianę silników i otwarcie spadochronu.
