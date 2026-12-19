# Trawniki, pobocza i drogi gruntowe

Zasoby w [art/pobocza.png](../art/pobocza.png) opracowano z czterech materiałów PBR udostępnionych na warunkach [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Poly Haven](https://polyhaven.com/license) i [ambientCG](https://docs.ambientcg.com/license/) pozwalają modyfikować te materiały i dołączać je do gry. Gotowy plik zawiera przetworzone tekstury. W trakcie gry nie są potrzebne połączenia z serwisami dostawców.

| Materiał | Twórca lub dostawca | Funkcja |
| --- | --- | --- |
| [Grass 002](https://ambientcg.com/view?id=Grass002) | [ambientCG, Lennart Demes](https://docs.ambientcg.com/legal/) | Krótka trawa. Materiał proceduralny o zróżnicowanej gęstości. |
| [Ground 003](https://ambientcg.com/view?id=Ground003) | [ambientCG, Lennart Demes](https://docs.ambientcg.com/legal/) | Grunt prześwitujący między źdźbłami. Przybliżenie powierzchni oznaczone przez dostawcę jako „Approximation”. |
| [Grass Path 3](https://polyhaven.com/a/grass_path_3) | Rob Tuytel | Drobne kamienie i ubita nawierzchnia. |
| [Park Dirt](https://polyhaven.com/a/park_dirt) | Christopher Melani | Jaśniejsze, piaszczyste i wilgotne fragmenty. |

[Moduł terenu](../verges.js) łączy te materiały ze starszymi teksturami roślinności i żwiru. Korzysta z klasy drogi oraz istniejącego pokrycia terenu. Skala ziaren, proporcje materiałów, ślady opon i woda w zagłębieniach są interpretacją na potrzeby gry. Ślady zmieniają wygląd powierzchni, nie zmieniają bryły kolizyjnej ani modelu zawieszenia.

## Odtworzenie atlasu

Do zwykłej kompilacji wystarczą gotowe pliki w repozytorium. Aby odtworzyć atlas, użyj oryginalnych map JPG w rozdzielczości 1024 × 1024 i przygotuj poniższe pliki w jednym katalogu.

- Rozpakuj pakiety [Grass002 1K JPG](https://ambientcg.com/get?file=Grass002_1K-JPG.zip) i [Ground003 1K JPG](https://ambientcg.com/get?file=Ground003_1K-JPG.zip). Usuń `_1K-JPG` z nazw map `NormalGL`, `Displacement`, `Roughness` i `Color`. W nazwach map koloru zastąp `_Color.jpg` przez `_diff.jpg`. Do Grass002 dołącz też mapę `Grass002_AmbientOcclusion.jpg`.
- Z kart Poly Haven pobierz dla każdego materiału pięć map 1K w formacie JPG. Zachowaj oznaczenia `diff`, `nor_gl`, `disp`, `rough`, `ao` i usuń `_1k` przed rozszerzeniem. Przykładowa nazwa wynikowa to `park_dirt_diff.jpg`.
- Nazwy i sumy SHA-256 wszystkich 19 niezmienionych map zawiera [art/verges.json](../art/verges.json). Po `npm ci` uruchom `node art/verges.cjs KATALOG_MAP` z katalogu gry. Skrypt sprawdza każdą sumę, koryguje kolor i okluzję, koduje kierunek normalnej oraz łączy wysokość z szorstkością. Wynikiem jest atlas 1408 × 1760. Cztery pola koloru mają po 704 × 704, cztery pola reliefu po 352 × 352. Zawinięte brzegi ograniczają widoczne łączenia przy filtrowaniu.

