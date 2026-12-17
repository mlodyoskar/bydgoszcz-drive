# Co najbardziej poprawiłoby realizm Bydgoszcz Drive

Pierwszy etap zrobiłbym na Górzyskowie. Na jednej krótkiej trasie można tam ocenić rytm zabudowy, nierówności ulicy, ruch na skrzyżowaniach i wygląd dachów. To również dobry obszar do porównania widoku z auta z lotem helikopterem.

## Punkt odniesienia

Obecna wersja wykorzystuje obrysy dróg i budynków, modele wysokości oraz dane o roślinności. Wiele detali architektury jest wymodelowanych w 3D. Część geometrii, kolorów i wnętrz wynika z interpretacji. Na Górzyskowie z pomiarów oszacowano również układ części stanowisk postojowych i położenie krzewów. Pomiary pochodzą z różnych dat. Liczba obiektów sama w sobie nie mówi, czy konkretny widok odpowiada dzisiejszej ulicy.

## Pierwszy odcinek próbny

1. **Kossaka 50 i 43.** Z tych samych punktów wykonałbym własne zdjęcia referencyjne na wysokości oczu kierowcy. Dla każdej strony ulicy zapisałbym wysokość aparatu, kierunek, pole widzenia, datę i warunki oświetlenia. Tablice i twarze można zamaskować już podczas przygotowywania materiałów.
2. **Gersona 28.** Zmierzyłbym krawędź jezdni, spadki, zjazdy i odstępy między zaparkowanymi autami. Następnie odtworzyłbym przejazd tą samą stroną ulicy w kabinie oraz z kamerą za samochodem.
3. **Stroma 34.** Porównałbym zbliżenie witryny z drugiej strony ulicy i z chodnika. Sprawdziłbym głębokość wnęk, odbicia w szkle, proporcje szyldu i to, czy przez szkło widać prawidłowo oświetlone wnętrze.
4. **Przelot nad osiedlem.** Zawis na 60 i 180 m, potem lot nad centrum w stronę Brdy. Warto porównać obrysy dachów, układ kominów, skalę zieleni i momenty zmiany szczegółowości sceny.

Tryb fotograficzny otwiera się klawiszem **T**. **P** przywołuje zapisane kadry, **G** ukrywa panel, **C** ukrywa pojazd, a **Enter** zapisuje zdjęcie. Do identycznych ujęć porównawczych można wykorzystać współrzędne w [postcards.js](postcards.js).

## Kolejność prac

| Priorytet | Zmiana | Efekt dla gracza | Jak to sprawdzić |
| --- | --- | --- | --- |
| 1 | Zmierzyć głębokość balkonów, wnęk, gzymsów i witryn na podstawie własnych zdjęć z kilku stron. Odtworzyć w geometrii szczegóły widoczne pod kątem. | Charakterystyczne miejsca rozpoznaje się również podczas skrętu. | Nałożyć obrysy z gry na zdjęcia z tej samej kamery. Porównać narożniki, linie dachu i wejścia. |
| 2 | Zagęścić siatkę terenu wzdłuż ulic. Osobno ująć profil poprzeczny, zjazdy, obniżenia krawężników, łaty asfaltu i studzienki. | Koła i zawieszenie reagują na to, co gracz widzi. | Przejechać tę samą trasę z kilkoma prędkościami i zapisać ruch pionowy każdego koła. |
| 3 | Przygotować osobne mapy chropowatości, normalnych i zabrudzeń dla szkła, tynku, blachy, cegły i betonu. Zróżnicować stopień zużycia po każdej stronie budynku. | Mokry asfalt, czysta szyba i zmatowiały lakier inaczej odbijają światło. | Zestawić te same kadry w południe, przy niskim słońcu i po deszczu. |
| 4 | Rozbudować ruch o pieszych, rowery, sygnalizację zależną od sytuacji, ustępowanie pierwszeństwa i obsługę przystanków. Dodać lokalne nagrania otoczenia z prawem do wykorzystania. | Ruch i dźwięk zmieniają się wraz z porą dnia i miejscem. | Obserwować przez kilka minut przejście, przystanek i skrzyżowanie. Sprawdzić blokady, przenikanie modeli i gwałtowne manewry. |
| 5 | Ujednolicić kolory oraz cienie między bliską i daleką geometrią. Płynnie zmieniać szczegółowość dachów i koron drzew. Dodać zmienną widoczność atmosferyczną i przestrzenne chmury. | Podczas lotu nie widać okręgu, w którym zmieniają się drzewa, budynki i woda. | Powtórzyć ten sam przelot helikopterem i szybkim odrzutowcem, nagrywając czas każdej klatki. |
| 6 | Zostawić obecny tryb zręcznościowy i dodać opcjonalny profil symulacyjny. Uwzględnić obciążenie i uślizg każdej opony, model amortyzatorów, efekt przypowierzchniowy helikoptera i wiatr boczny. | Można zachować szybki drift i nitro, a oddzielnie ćwiczyć dokładniejsze prowadzenie. | Porównać hamowanie, slalom, zachowanie po najechaniu na krawężnik oraz lądowanie z wiatrem. |

## Jak utrzymać płynność

Najpierw zachowałbym wersję offline. Dodatkowe detale warto ładować w pobliżu kamery, a pozostałe wyświetlać jako uproszczone modele. Najcięższe materiały z fotogrametrii można przygotować jako opcjonalny lokalny pakiet dzielnicy. Przed wprowadzeniem większych zmian zapisałbym czas klatki, zużycie pamięci i czas startu na tym samym komputerze przy tym samym ustawieniu grafiki.

Przykładowe cele dla odcinka próbnego to zgodność punktów kontrolnych elewacji z fotografiami w granicach 2% szerokości kadru, brak widocznego przeskoku obiektów przy zmianie szczegółowości i czas renderowania do 16,7 ms dla 95% klatek przy 60 Hz na wybranym komputerze testowym. To proponowane kryteria przyszłej oceny.

## Materiały

W [README](README.md#materiały-i-pochodzenie-danych) są źródła geometrii oraz informacje o przetworzeniu danych. [Wykaz materiałów odniesienia](REFERENCJE.md) pomoże znaleźć zdjęcia i opisy obiektów do porównań. Przy nowych pomiarach warto prowadzić wykaz dat, dokładności i źródła każdego elementu, żeby odróżnić stan potwierdzony w terenie od przybliżenia.
