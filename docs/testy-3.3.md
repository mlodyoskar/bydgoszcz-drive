# Bydgoszcz Drive 3.3.0

## Szybka próba

Otwórz **Bydgoszcz-Drive.html** w przeglądarce z WebGL 2 i odśwież poprzednio otwartą kartę. Wciśnij **M**, przejdź do **Przejazdów**, wybierz punkt i naciśnij **Teleportuj**. Klawiszem **V** włączysz dźwięk. Na telefonie dotknij minimapy, a potem pedału **+**.

| Miejsce | Co zrobić i co obserwować |
| --- | --- |
| Mistrz Twardowski | Poczekaj na otwarcie okna, gest dłoni i ukłon. Po około 22 sekundach kamera wraca do auta. Wcześniej możesz ruszyć lub zmienić widok. |
| Bistro | Jedź prosto, aż złożysz parasol. Powtórz teleport i sprawdź, które meble pozostały na miejscu. |
| Latarnia | Wybierz zmierzch pod **L** i wciśnij **W**. Po trafieniu w słup gasną diody i oświetlenie jezdni. |
| Hydrant | Obserwuj rozprysk z boku, przeciągając myszą. Na chodniku zostają metalowy kołnierz i przez kilkanaście sekund mokra plama. |
| Płot, tuja, brama i żywopłot | Przejedź przez wybrany element. Po powrocie do tego miejsca odcinek ogrodzenia będzie wyłamany albo gałęzie będą ugięte. |
| Rutkiewicza i Krzyszkowiaka | Porównaj uderzenie w ławkę i tylną szybę z ukośnym przejazdem przez boczną ścianę wiaty. |
| Kossaka 51 | Wyszukaj adres na karcie **Wszystkie**. Sprawdź wejścia do budynku, fakturę ulicy i pracę kół przy przejeździe przez krawężnik. |

W trybie solo odświeżenie strony przywraca wyposażenie i zieleń. Aby pojeździć razem, w prywatnym pliku naciśnij **O → Utwórz pokój → Kopiuj link**. Wyślij znajomym zaproszenie. Plik właściciela pozwala tworzyć kolejne pokoje i powinien zostać u Ciebie.

## Wyniki na komputerze testowym

Test wykonano w Chrome 159 na Apple M5, z akceleracją grafiki, ustawieniem **Wysoka**, skalą ekranu 1 i odświeżaniem około 60 Hz. Każda scena w Full HD miała 38 klatek rozgrzewki oraz 126 mierzonych klatek. Obie wersje korzystały z tego samego kroku symulacji i tych samych ustawień. Pomiar obejmuje przejazd lub postój po wczytaniu sceny. Pomija pierwsze rozpakowywanie gry i przerwę na teleportację.

| Próba | Sceny | Klatki na scenę | Średnia liczba klatek na sekundę |
| --- | ---: | ---: | ---: |
| 3.2.1, 1920 × 1080 | 8 | 126 | 60,02 |
| 3.3.0, 1920 × 1080 | 8 | 126 | 60,01 |
| 3.3.0, 1152 × 720 | 9 | 216 | 60,01 |
| 3.3.0, 1920 × 1080 z dźwiękiem | 5 | 211 | 60,00 |

Poniżej podano w milisekundach odstępy między końcami kolejnych klatek w Full HD. Wartość p95 oznacza, że w 95% próby odstęp wynosił najwyżej tyle, ile podano w tabeli. Dla p99 próg wynosi 99%. Ostatnia kolumna porównuje średnią liczbę trójkątów rysowanych we wszystkich przebiegach renderowania jednej klatki.

| Scena | 3.2.1 p95 | 3.3.0 p95 | 3.3.0 p99 | Zmiana liczby trójkątów |
| --- | ---: | ---: | ---: | ---: |
| Kossaka | 18,0 | 18,1 | 19,4 | +3,6% |
| Stary Rynek | 18,1 | 17,7 | 18,2 | +5,4% |
| Pas 08, start z nitro | 17,8 | 18,1 | 20,1 | +0,0% |
| Przejazd przez most | 18,2 | 18,0 | 19,2 | +2,0% |
| Niski lot | 19,8 | 20,6 | 24,0 | +0,7% |
| Wysoki lot | 17,8 | 17,8 | 18,6 | -0,5% |
| Górzyskowo o zmierzchu | 17,9 | 17,7 | 18,0 | +4,0% |
| Niemcz w deszczu | 18,4 | 18,1 | 20,2 | +4,9% |

Średni czas wykonania kodu klatki na procesorze wynosił 2,84 ms w 3.2.1 i 2,99 ms w 3.3.0. Średnio na klatkę przypadło odpowiednio 2,140 i 2,208 mln trójkątów. W żadnej z badanych scen WebGL nie zgłosił błędu. Odświeżanie ogranicza porównanie maksymalnej wydajności. Wynik może się różnić na innym sprzęcie, w szczególności na telefonach.

## Sprawdzone scenariusze

- **Mapa.** Zweryfikowano ustawienie czterech pojazdów naziemnych w każdym z 16 punktów. W przeglądarce przetestowano wyszukanie i teleportację. W 15 próbach jazdy na wprost Brda GT trafiła w przeszkody i przejechała co najmniej 48 cm środkiem auta za wskazany punkt bez twardego odbicia. W ostatnim punkcie sprawdzono pokaz pod kamienicą. Lista 98 miejsc do odwiedzenia pozostała bez zmian.
- **Rynek i most.** Sprawdzono czasy występu w strefie Europe/Warsaw dla lata i zimy, zamknięcie okna oraz usunięcie modelu po odjeździe. W pięciu proporcjach obrazu badano położenie okna i przerwanie zbliżenia. Sprawdzono 56 uderzeń w donice i latarnie mostowe z dwóch stron. Dla 18 lamp na rynku porównano pozycje i identyfikatory w obu wariantach szczegółowości.
- **Ulice i budynki.** Test geometrii objął 71 228 budynków w obu wariantach szczegółowości. Sprawdzono 531 843 próbki położenia na pasach ruchu. Test nie wykazał blokady w próbkach. Nie gwarantuje to prawidłowej geometrii każdego zjazdu na całej mapie.
- **Samochód i otoczenie.** Profile trzech aut sprawdzono przy 30, 60, 120 i 144 Hz. Próby objęły obciążenie w zakręcie, ugięcie podczas hamowania, kierowanie i najazd na krawężnik prawymi kołami. Dla 1193 dodatkowo opracowanych przęseł i bram sprawdzono 2386 trafień lokalnych i zdalnych w 136 układach. Osobno sprawdzono ugięcie krzewów, rozpad sztachet, rozbicie szyby oraz składanie parasola.
- **Piesi.** W symulacji 98 okolic sprawdzono 4251 postaci. Próby uwzględniły ruch powiek, kierunek spojrzenia, krok na krawężniku, reakcję na sygnał, przeszkody i odzyskiwanie równowagi. W jednym z przejazdów GT przy kontakcie z pieszym prędkość zmieniła się z 17,34 do 16,76 m/s. W wolnej próbie przy 1,29 m/s pieszy zachwiał się i pozostał na nogach. Wynik zależy od prędkości, punktu uderzenia i masy.
- **Ruch uliczny.** Sprawdzono kolejkę sześciu aut, 63 sytuacje na skrzyżowaniu i zakręt autobusu linii 94 na Bydgoskiej. W rozszerzonym teście 12 240 ukośnych spotkań przy każdej z trzech częstotliwości żadna para nie utknęła. W 7 wariantach wystąpiło chwilowe przenikanie obrysów dwóch aut, przy kącie 10° lub 170° i niewielkim dystansie do spotkania.
- **Tryb wieloosobowy.** W testach pokój pomieścił 16 kierowców, licząc gospodarza. Sprawdzono odrzucenie siedemnastej osoby, przejęcie pokoju, ponowne dołączenie, start 16 pojazdów oraz osiem równoczesnych zderzeń par. W lokalnych próbach z dwiema przeglądarkami drugie auto przejechało przez otwór w ogródku, wiacie lub ogrodzeniu. Trzecia osoba widziała wcześniejsze zmiany od razu po dołączeniu.

## Próba po aktualizacji serwera

16 klientów WebSocket przesłało 288 aktualizacji położenia. Pozostałe osoby w pokoju odebrały w sumie 4320 aktualizacji w ciągu 1,25 s. Sprawdzono serię 160 zmian otoczenia, 60 współdzielonych postaci i równoczesne zderzenia ośmiu par. Do próby protokołu użyto klientów bez renderowania grafiki.

W odrębnym teście gospodarz otworzył docelowy plik HTML, a gość pobrał grę przez zaproszenie. Sprawdzono czat i sprint na kilometr. Brda RS przejechała go w 9,321 s, a Brda KX w 6,700 s. Wspólną jazdę sprawdzono też w Chrome oraz WebKit z synchronizacją pogody, odtwarzaniem dźwięku, zmianą pojazdu i rozłożeniem skrzydeł koparki.

W widoku dotykowym 390 × 844 gość otworzył mapę i użył ekranowego gazu. Gospodarz odebrał zniszczenia ogródka na Rynku, hydrantu, latarni i wiaty przy Rutkiewicza. Po zniszczeniu 11 elementów bistro oraz sześciu elementów zieleni i płotu w kolejnych pokojach drugie auto przejechało bez powtórnego zderzenia z nimi. Trzecia osoba zastała te przejazdy otwarte.

## Ograniczenia

Masywne mury, budynki i część stałych podpór zatrzymują pojazd. Piesi oraz postać z legendy są stylizowani. Detale fasad, wnętrza i kolory, zwłaszcza przy Kossaka 51, stanowią przybliżenie. Część modeli korzysta z materiałów CC0.

Gracz dołączający do pokoju otrzymuje do 2048 ostatnich zmian otoczenia. Poszczególne odłamki, spadające elementy i krople są obliczane lokalnie, dlatego mogą być w innych miejscach u różnych osób. Po opuszczeniu pokoju gra przywraca wcześniejszy stan jazdy solo. Widoki telefonu sprawdzano w emulacji przeglądarki.

## Jak odtworzyć próby

W rozpakowanych źródłach uruchom poniższe polecenia z katalogu projektu. Pomiary obrazu wymagają zainstalowanego Chrome.

```sh
npm ci
npm run build
npm test
npm run test:world
npm run test:transport
npm run test:perf
npm run test:perf -- small
npm run test:perf -- audio
```

Wyniki pomiarów dołączono w folderze `docs/pomiary`. Polecenie `npm run test:live` wymaga skonfigurowanego serwera. Opis konfiguracji znajduje się w `server/README.md`. Próby w przeglądarkach, porównanie na starszej kompilacji i dodatkowe testy obciążeniowe wykonano osobno.
