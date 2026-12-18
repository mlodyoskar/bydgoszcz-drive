# Bydgoszcz Drive 3.4

## Uruchomienie

Otwórz aktualny plik gospodarza **Bydgoszcz-Drive.html** w osobnej karcie. Naciśnij **O**, utwórz pokój i wybierz **Kopiuj link**. Osoba zaproszona otwiera adres z kodem, wybiera pseudonim i dołącza. Gospodarz przechowuje swój prywatny plik u siebie. Wersja zbudowana przez `npm run build` ma lokalne pokoje. [Instrukcja budowania wersji online](../server/README.md) opisuje osobną kompilację i weryfikację.

## Trasy próbne

| Próba | Oczekiwany efekt |
| --- | --- |
| Na moście naciśnij F, odwróć się i podejdź do auta | Drzwi otwierają się, postać opuszcza fotel. Przy własnym pojeździe znów możesz użyć F. |
| Od strony Mostowej przejdź w stronę mostu i nabrzeża | Pamiątkowe szyny leżą w bruku, nad nimi nie wisi fragment przewodu. Chodnik łączy się z placem i schodami. |
| G → Jetpack, potem Spacja i Shift | Wysokość rośnie, smugi dysz i postawa odpowiadają ciągowi. Po puszczeniu sterowania postać zawisa. |
| M → Spacery → Spacer po Górzyskowie → Skok z 1000 m | Shift przyspiesza nurkowanie. Spacja otwiera, zwija i ponownie otwiera czaszę. J przełącza na jetpack. |
| G → Nad Brdę | Postać pływa i poddaje się nurtowi. Przy brzegu użyj Spacji lub wystartuj z wody przyciskiem J. |
| W pokoju dwie osoby wybierają G → Próba zderzenia | Jedna wybiera Pieszy, druga Kierowca. Po uderzeniu postać upada i wstaje, samochód zachowuje większość pędu. |
| Menu → X na padzie | Widać podgląd ruchu obu drążków i spustów. Wyjście z menu nie uruchamia skoku ani gazu. |

## Kontrole automatyczne

Wydanie przeszło `npm test`, `npm run test:world`, `npm run test:transport` oraz `npm run test:browser`. W Chrome dwie lokalne karty wymieniły ruch pieszych, zderzenie, stan spadochronu oraz jetpacka bez żądania do internetu. Wyjścia i powroty do wszystkich sześciu pojazdów sprawdzono w działającej grze.

* Przez 17 612 klatek animacji maksymalny błąd długości badanego odcinka nogi wyniósł 3,46 × 10⁻¹³ m. W osobnej rozgrywce w Chrome wszystkie 826 klatek po przejściu od upadku do biegu, skoku i jetpacka zmieściło się w tolerancji.
* 288 konfiguracji wyskoku sprawdzało m.in. wirnik, kabinę i kontakt z podłożem. Wokół Mostowej i nabrzeża porównano 3042 punkty nawierzchni z wysokością stóp. Największa różnica wyniosła 1,6 mm.
* Symulowane wejście przez Gamepad API w Chrome i WebKit objęło częściowy gaz, sterowanie analogowe, nitro, mapę, garaż, chodzenie, skok, jetpack, spadochron, lot, odłączenie i ponowne połączenie. Parowanie przez Bluetooth oraz działanie silników wibracji wymagają fizycznego urządzenia.
* Na głównym serwerze test objął 16 połączeń WebSocket, 288 komunikatów pozycji i 4320 odebranych aktualizacji. Sprawdzono zderzenia ośmiu par pojazdów, współdzielonych przechodniów, ruch, 160 przedmiotów, pełną listę startową, ochronę dostępu, zmianę gospodarza i zamknięcie pokoju. Dwie sesje przeglądarki dołączyły przez prywatne zaproszenie. Sprawdzono czat, polski pseudonim, sprint, ruch postaci, uderzenie samochodem i wstawanie. Osobną próbę rozpoczęto padem.

## Płynność i ostrość

Pomiary wykonano w Chrome 159 na Macu przy 1920 × 1080, w trybie Wysoka, z synchronizacją około 60 Hz. [11 scen postaci](pomiary/3.4.0-foot.json) po 202 klatki dało 60,00 FPS. [8 scen jazdy i lotu](pomiary/3.4.0-full.json) po 126 klatek dało 60,00 FPS. Wyniki opisują to urządzenie i te sceny. W szczególności nie mierzą zapasu wydajności ponad częstotliwość ekranu.

Porównanie wcześniejszej wersji lokalnej i wydania 3.4 w rozdzielczości 1440 × 852 przy identycznej kamerze dało zgodność pikseli na Rynku, przy Gersona, przy Kossaka, w kolejnym punkcie Górzyskowa i w Niemczu. Szósta scena na Mostowej zmieniła się po przebudowie dojścia do mostu. W oddzielnej próbie trybu Auto wymuszono okres wolnego odświeżania, po którym przywrócono płynne odstępy. Dawny mechanizm pozostał przy 931 × 577, nowy wrócił do początkowej rozdzielczości 1420 × 880.

Optymalizacje obejmują ograniczenie przesyłania danych animacji, ponowne użycie istniejących fragmentów miasta i wspólną aktualizację transformacji przy generowaniu sześciu ścian mapy odbić. Zmieniono też sposób liczenia wywołań rysowania w diagnostyce, gdzie niektóre przebiegi były sumowane podwójnie. Surowe liczby wywołań i trójkątów z poprzednich raportów nie są bezpośrednio porównywalne.

Eksperymentalna wersja graficzna ma własne materiały i pomiary. Powyższe wyniki dotyczą wydania 3.4.

