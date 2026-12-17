# Bydgoszcz Drive

**[Pobierz grę z prywatnego wydania](https://github.com/mlodyoskar/bydgoszcz-drive/releases/latest)** · [Rozwój realizmu](REALIZM.md) · [Źródła i materiały odniesienia](REFERENCJE.md)

Swobodna jazda po Bydgoszczy i Niemczu w trzech samochodach oraz loty odrzutowcem i helikopterem. Na mapie jest 98 wyróżnionych miejsc i 42 081 punktów adresowych. Wśród 71 228 obrysów budynków są zarówno modele z indywidualnie opracowanymi detalami, jak i modele tworzone według reguł. Układ ulic i bryły są przybliżeniem rzeczywistości.

![Przejazd przez centrum Bydgoszczy](docs/bydgoszcz.jpg)

## Uruchomienie

Z sekcji **Assets** w wydaniu pobierz plik **Bydgoszcz-Drive.html**. Otwórz go w aktualnej przeglądarce z włączonym WebGL 2 i akceleracją grafiki. Pierwsze uruchomienie może potrwać kilka sekund, bo gra rozpakowuje mapę. Wszystkie dane, dźwięki i modele są dostępne lokalnie. Podczas gry nie trzeba łączyć się z internetem.

## Szybki start na Górzyskowie

1. Naciśnij **M** lub kliknij minimapę w lewym dolnym rogu. Wybierz zakładkę **Górzyskowo**.
2. Wpisz **Gersona 28**. Kliknij wynik, a potem **Teleportuj**. Po przybliżeniu mapy można też kliknąć numer domu. Cel na mapie wskazuje adres. Samochód pojawi się na pobliskiej drodze z miejscem do ruszenia.
3. Naciśnij **C**, żeby zmienić kamerę, lub **T**, żeby obejrzeć okolicę w trybie fotograficznym. Wśród zapisanych kadrów w pobliżu Gersona są wejścia do domów i ogródki.
4. Wybierz **M**, kliknij szkołę przy Kcyńskiej albo inny punkt i użyj **Wyznacz trasę**. Zielona linia poprowadzi do miejsca wjazdu. Krzyżyk obok odległości kończy nawigację.

## Kilka miejsc do odwiedzenia

| Z ulicy | Z powietrza |
| --- | --- |
| ![Witryna pracowni przy Stromej](docs/stroma.jpg) | ![Helikopter nad Górzyskowem](docs/helikopter.jpg) |
| Stroma 34, pracownia cukiernicza | Zawis nad Górzyskowem |
| ![Zabudowania dawnego folwarku](docs/orla.jpg) | ![Most Fordoński nad Wisłą](docs/most-fordonski.jpg) |
| Orla 66, dawny folwark | Most Fordoński |

Wybierz **Górzyskowo 14** na mapie, aby wjechać autem do otwartej hali. Po wpisaniu adresu możesz też wybrać **Helikopter** albo **Odrzutowiec** i obejrzeć okolicę z powietrza.

![Parking przy Gersona](docs/gersona.jpg)

Na Górzyskowie wykorzystano m.in. zagęszczony opis podłoża, zmierzone położenia części roślin i obrysy parkingów. Zeskanowane sylwetki aut pomogły oszacować rzędy stanowisk postojowych. Rozmieszczenie linii i część elementów wyposażenia są interpretacją. Część ulic objętych robotami w danych źródłowych jest w grze przejezdna.

## Sterowanie

| Klawisz | Działanie |
| --- | --- |
| W lub ↑ | Gaz |
| S lub ↓ | Hamowanie, następnie cofanie |
| A i D lub ← i → | Skręt |
| Spacja | Hamulec ręczny, inicjacja poślizgu |
| Shift | Nitro bez limitu czasu, trzymaj w trakcie jazdy |
| M lub minimapa | Mapa, adresy, nawigacja i teleportacja |
| C | Widok zza auta, oddalony, za kierownicą lub z maski |
| 1, 2, 3 | Wybór samochodu |
| 4, 5 | Odrzutowiec, helikopter |
| G lub Esc | Garaż, pauza, ustawienia jakości grafiki i jazdy próbne |
| K | Zmiana lakieru |
| L | Pora dnia i pogoda |
| T | Włącz lub wyłącz tryb fotograficzny |
| Mysz, rolka | Rozglądanie i zmiana odległości kamery |
| V | Dźwięk silnika, nitro, uderzeń i otoczenia |
| R | Naprawa i powrót na drogę |
| H | Pomoc |
| F | Pełny ekran w obsługiwanej przeglądarce |

Podczas driftu wciśnij spację na zakręcie i odpuść ją, gdy tył auta zaczyna się ślizgać. Skontruj kierownicą. Nitro daje gwałtowne przyspieszenie. Po ciężkim zderzeniu zwolnij i ponownie naciśnij Shift. Mokra nawierzchnia wydłuża drogę hamowania.

Uderzenia w drzewa, latarnie, znaki, kosze, hydranty i lekkie elementy ulicy odbierają część prędkości. Złamany obiekt nie zatrzymuje auta przy ponownym przejeździe. Najnowsze przewrócone modele pozostają w otoczeniu. Gra usuwa starsze odłamki, żeby ograniczyć zużycie pamięci. Przeładowanie strony przywraca obiekty. Budynki, mury, bariery, konstrukcje nośne oraz słupy sieci trakcyjnej pozostają przeszkodami.

W trybie fotograficznym używaj myszy, WASD, Q i E do poruszania kamerą. Z i X zmieniają przechylenie. P przechodzi do następnego kadru w pobliżu, G ukrywa panel, C przełącza widoczność auta, L zmienia światło, a Enter zapisuje zdjęcie.

Na urządzeniach dotykowych używaj przycisków ekranowych. Przy problemach z płynnością wybierz w garażu niższą jakość obrazu. Najlepszy efekt daje komputer z szybkim układem graficznym.

## Lot helikopterem Brda Heli

Naciśnij **5**, żeby wystartować z dachu szpitala Jurasza. Przytrzymaj **W** do rozpędzenia wirnika i oderwania od płyty. Jeśli chcesz zacząć nad skateparkiem na Górzyskowie, otwórz **G** i kliknij **Górzyskowo**. Na mapie **M** wybierz punkt i kliknij **Helikopter**, aby zawisnąć nad nim. Wpisz **lądowisko** i wybierz **Start z H**, żeby zacząć na jednym z dziewięciu oznaczonych stanowisk.

| Klawisz | Działanie |
| --- | --- |
| W, S | Wznoszenie i zniżanie |
| ↑, ↓, ←, → | Lot do przodu, do tyłu i na boki |
| A, D lub Q, E | Obrót w miejscu i w locie |
| Shift | Przyspieszenie w przód, do około 262 km/h |
| Spacja | Wyhamowanie do zawisu |
| B | Włączanie i przerywanie lądowania z asystą |
| X | Reflektor pod kabiną |
| C | Widok zza helikoptera, oddalony, w kabinie, pionowo w dół |
| R | Powrót na lądowisko startowe lub ostatnie odwiedzone |
| 1–3 | Wsiądź do wybranego auta na pobliskiej drodze |

Helikopter stopniowo wytraca prędkość po zwolnieniu przycisków. Wskaźnik obok prędkości pokazuje prześwit nad płytą, dachem lub terenem. Cienkie kółko na celowniku lądowania oznacza punkt H, a środkowa kropka położenie helikoptera. Wyhamuj przed celem. Przyciskiem **B** możesz wyrównać położenie nad bliskim lądowiskiem albo posadzić maszynę na płaskiej powierzchni. Woda, stromizna, kontakt wirnika z drzewami i zbyt szybkie przyziemienie utrudniają manewr. Nad przeszkodami wybierz więcej miejsca na podejście.

## Lot odrzutowcem Brda Aero

Naciśnij **4** i trzymaj **W**, aż samolot oderwie się od pasa 08. Na małej wysokości skoryguj tor lotu klawiszem **↓**. Naciśnij **Shift**, aby rozpędzić samolot do około 991 km/h w poziomie. W hangarze **G** wybierz **Lądowanie**, aby poćwiczyć powrót na pas. Na mapie **M** możesz zacząć nad wybraną lokalizacją, klikając **Odrzutowiec**.

| Klawisz | Działanie |
| --- | --- |
| W, S | Zwiększ lub zmniejsz ciąg |
| A, D | Zakręt z przechyłem |
| ↓, ↑ | Nos w górę lub w dół |
| ←, → | Obrót wokół osi podłużnej, beczka |
| Q, E | Ster kierunku |
| Ctrl | Poziomowanie |
| X | Chowanie lub wysuwanie podwozia |
| Shift | Maksymalna moc |
| Spacja | Hamulec, na podejściu przygotowanie do hamowania po dotknięciu pasa |
| B | Podejście na kierunku pasa przy małej prędkości lub powrót do ręcznego sterowania |
| C | Widok zza samolotu, oddalony, w kabinie lub z dziobu |
| R | Ponowny start z lotniska |

W obu maszynach działają **L** do zmiany warunków, **V** do włączenia dźwięku oraz **T**, **G** i **P** do robienia zdjęć i przeglądania ujęć. Podczas lotu zamiast trasy drogowej możesz wskazać kurs na wybrany punkt. W trybie samochodowym wyszukaj **EPBY** na mapie i wybierz **Teleportuj**, aby sprawdzić nitro na pasie startowym.

## Skatepark na Górzyskowie

Wybierz na mapie **Skatepark Górzyskowo**, użyj przycisku **Teleportuj** i przytrzymaj **W**. Auto jest już ustawione na rozbiegu. W powietrzu nie ma napędu na koła. Po przyziemieniu zobaczysz wynik w metrach. W trybie fotograficznym naciśnij **P** kilka razy, żeby obejrzeć również miniboisko, plac zabaw, siłownię i wybieg dla psów.


## Jak powstaje świat

Do mapy przeliczono obrysy dróg, budynków, terenów zielonych i wody. Model wysokości terenu ma krok 4 m. Przejazdy pod budynkami, pomosty, nasypy i skrzyżowania wielopoziomowe mają własne poprawki. Dla części budynków wykorzystano trójwymiarowe połacie dachu i pomiary wysokości. Detale powstają z geometrii, np. z profili gzymsów, ościeży, balkonów, balustrad, latarni i podziałów stolarki. Rozdzielczość geometrii zależy od odległości od auta. Zdjęcia posłużyły do analizy proporcji i materiałów.

Granice naszego obszaru gry wynoszą około 23,2 × 18,8 km wokół punktu 53,125° N i 18° E. Oś X biegnie na wschód, Z na południe, Y w górę. Jednostką jest metr. Część współrzędnych wejściowych ma postać całkowitych decymetrów. W różnych miejscach dane pomiarowe pochodzą z różnych lat. Nad miastem odległe dachy i drzewa mają prostsze bryły. Położenie lądowisk pochodzi z danych mapy. Płyty, ich oznakowanie, przeszkody, obszary ruchu i parametry lotu stanowią interpretację na potrzeby rozgrywki. Występują interpretacje kolorów i otworów, uzupełnienia zieleni, uproszczone przejazdy i dziedzińce. Rozkład pomników cmentarnych jest umowny. Gra dopuszcza jazdę po części ciągów pieszych, a trasy komunikacji miejskiej mają symulowany ruch. Mapa służy wyłącznie do rozgrywki.

## Powtórzenie kompilacji

Sklonuj repozytorium lub rozpakuj archiwum źródeł. W katalogu z plikiem package.json przy użyciu Node.js 24 i npm wykonaj poniższe polecenia. Pobranie bibliotek podczas pierwszej instalacji wymaga internetu.

```sh
npm ci
npm test
npm run build
```

Wynikowy plik **Bydgoszcz-Drive.html** zawiera cały kod, skompresowane dane, tekstury i licencje bibliotek. Plik index.html jest szablonem. Nie służy do bezpośredniego uruchamiania. Dodatkowe testy pełnego świata wykonasz przez `npm run test:world`, transportu przez `npm run test:transport`, a samych lotów przez `npm run test:flight`.

| Część gry | Pliki źródłowe |
| --- | --- |
| Uruchomienie, scena i ładowanie obszarów | main.js, world.js, assets.js, geo.js |
| Pojazdy, wnętrza i kamery | models.js, car.js, coach.js, cockpit.js, photo.js |
| Drift, nitro, zderzenia i wyłamywanie obiektów | physics.js, contact.js, nitro.js, fittings.js, falling.js, timber.js |
| Helikopter i podmuchy | helicopter*.js, rotor*.js, helipads.js, padPaint.js |
| Odrzutowiec i lotnisko | jet*.js, flight*.js, runway.js, taxiways.js |
| Widok z powietrza | panorama.js, skyline.js, horizon.js, panorama.bin |
| Ulice i zabudowa | architecture.js, gorz*.js, fenestra*.js, street.js, regulations.js |
| Teren, cienie i odbicia | terrain.js, pavement.js, sun.js, optics.js, rainfall.js |
| Mapa i trasy | data.js, map.js, address.js, spawn.js |
| Ruch uliczny i komunikacja | traffic.js, transit.js, itinerary.js |
| Kompilacja i testy | build.cjs i pliki z rozszerzeniem .mjs |

## Materiały i pochodzenie danych

- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright/pl), [wyciąg Geofabrik dla województwa kujawsko-pomorskiego](https://download.geofabrik.de/europe/poland/kujawsko-pomorskie.html) z 16 grudnia 2026 r. Przetworzona baza OSM z drogami, budynkami, wodą, obiektami, adresami, liniami komunikacji i poprawkami sieci jest dołączona w plikach JSON i BIN na warunkach [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [GUGiK, numeryczny model terenu](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-terenu-nmt/), [model pokrycia terenu](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-pokrycia-terenu-nmpt/), [modele 3D budynków](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/), [EGiB](https://www.geoportal.gov.pl/pl/dane/ewidencja-gruntow-i-budynkow-egib/), [ortofotomapa](https://www.geoportal.gov.pl/pl/dane/ortofotomapa-orto/) i [dane adresowe WFS](https://www.geoportal.gov.pl/pl/usluga/uslugi-pobierania-wfs/). Przeliczono układ współrzędnych, rozdzielczość, obrysy, wysokości i klasy materiałów. Numeracja adresowa uwzględnia również punkty z OSM.
- [Modele 3D drzew © GUGiK](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-drzew/) na licencji [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Do gry wykorzystano przetworzone lokalizacje i wysokości, autorskie bryły koron i pni oraz uzupełniono lasy.
- [Urząd Miasta Bydgoszczy, granice rad osiedli](https://www.bydgoszcz.pl/apps/osiedla-mapa/). Geometrię przeliczono do układu mapy gry i uproszczono.
- Cztery arkusze tekstur materiałowych i roślinnych wygenerowano od podstaw narzędziem ImageGen. W katalogu **art** są pliki PNG oraz odpowiadające im opisy generacji w plikach TXT. Własne wzory powierzchni, szyldy i znaki tworzy też kod silnika. Biblioteki Three.js i Earcut mają informacje licencyjne osadzone w gotowej grze.
- Dalsze odnośniki do materiałów opisowych i fotograficznych znajdują się w pliku [Materiały odniesienia](REFERENCJE.md).
