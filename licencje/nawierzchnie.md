# Nawierzchnie ulic i mostów

Tekstury z biblioteki [Poly Haven](https://polyhaven.com/license) zostały udostępnione na warunkach [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Do gry trafiają trzy lokalne atlasy. Zawierają [kolory](../art/szosy.png), [normalne i szorstkość](../art/kruszywo.png) oraz [ziarno granitu i wysokość nawierzchni](../art/granit.png). Można grać bez połączenia z serwerem biblioteki.

| Materiał | Autor | Szerokość oryginalnego pola | Zastosowanie |
| --- | --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | 3 m | Starszy asfalt i drobne spękania |
| [Clean Asphalt](https://polyhaven.com/a/clean_asphalt) | Dimitrios Savva | 2,1 m | Nowsza nawierzchnia i remontowane fragmenty |
| [Concrete Pavement](https://polyhaven.com/a/concrete_pavement) | Charlotte Baglioni | 1,8 m | Płyty chodnikowe |
| [Cobblestone Pavement](https://polyhaven.com/a/cobblestone_pavement) | Charlotte Baglioni | 2,5 m | Bruk na ulicach |
| [Pavement 05](https://polyhaven.com/a/pavement_05) | Jan Burghardt | 3,4 m | Drobna kostka na moście Staromiejskim |
| [Granite Tile 03](https://polyhaven.com/a/granite_tile_03) | Charlotte Baglioni | 1,8 m | Płyty Rynku i Mostowej, krawężniki, ziarno kruszywa |
| [Pavement 04](https://polyhaven.com/a/pavement_04) | Jan Burghardt | 3,1 m | Prostokątna kostka m.in. na Gersona i Kossaka |

[Opis odcinka ulicy Gersona od strony ul. Grobla](https://zdmikp.bydgoszcz.pl/pl/drogi-miejskie/5938-kolejny-odcinek-ul-gersona-z-twarda-nawierzchnia) potwierdza zastosowanie betonowej kostki brukowej. Skala, zużycie i kolor materiałów, łaty asfaltu, położenie śladów kół, włazy i rozkład wody stanowią interpretację na potrzeby gry. Materiały nie są pomiarami poszczególnych ulic.

Opis [remontu mostu Staromiejskiego](https://www.bydgoszcz.pl/aktualnosci/tresc/most-staromiejski-od-dekady-wizytowka-bydgoszczy/) potwierdza granitową kostkę jezdni i kamienne płyty chodników. W grze szerokość spoin, kolory kamienia i lepiku, wykruszenia oraz ślady ruchu pieszych są przybliżone.

## Powtarzalność

[Skrypt przygotowania tekstur](../art/roads.cjs) sprawdza sumy SHA-256 źródeł z [wykazu map](../art/road-scans.json). Dla każdego materiału łączy mapy koloru, okluzji, normalnych OpenGL, szorstkości i wysokości w rozdzielczości 1024 × 1024. Zawija obrzeża, uwzględnia okluzję w kolorze, obraca normalne do współrzędnych świata i miesza szorstkość z wysokością. [Kod silnika](../roadScans.js) koryguje odcień i wielkość powtórzeń względem ulicy.

[Oddzielny skrypt](../art/granit.cjs) sprawdza sumy SHA-256 [pięciu map granitu 2K](../art/granit.json) i sześciu pól wysokości 1K z dotychczasowych skanów. Usuwa z granitu wzór oryginalnych fug, łączy ziarno i nachylenie w kanałach RGB, a do kanału alfa wpisuje głębokości nawierzchni. [Materiał płyt](../quarry.js) wyznacza spoiny i fazy krawędzi w metrach, dzięki czemu światło na Rynku i Mostowej odpowiada podziałowi kamienia. Pola wysokości służą do obliczenia przesunięcia próbki na bruku. Kształt podłoża pod kołami i stopami pozostaje bez zmian.

Zwykła kompilacja korzysta z gotowych plików PNG. Opcjonalne odtworzenie ich z oryginalnych map wymaga dostępu do serwera plików Poly Haven. Po instalacji zależności wykonaj w katalogu projektu poniższe polecenia.

```sh
node art/roads.cjs reports/skany-ulic --download
node art/granit.cjs reports/skany-ulic --download
```

