# Hydranty, uliczne kosze, latarnie i słupki

Modele i mapy źródłowe czterech przedmiotów udostępniono na warunkach [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Poly Haven](https://polyhaven.com/license) i [tevy](https://tevy.dev/docs) dopuszczają modyfikację i redystrybucję zasobów wraz z grą. Po pobraniu gry nie ma połączeń z serwerami dostawcy.

| Model | Autor | Wykorzystanie w grze |
| --- | --- | --- |
| [Fire Hydrant](https://polyhaven.com/a/fire_hydrant) | Gonçalo Felício | Fragmenty korpusu, kołnierz, klucz i pokrywy nasad. Powłoki `fire_hydrant` i `fire_hydrant_aged`. |
| [Metal Trash Can](https://polyhaven.com/a/metal_trash_can) | GurJas Studios | Otwarty pojemnik z przetłoczeniami i okuciami. Powłoki `metal_trash_can` i `metal_trash_can_rust`. |
| [Street Lamp](https://tevy.dev/models/street-lamp) | tevy | Ocynkowany słup, fundament i oprawa z wygiętym ramieniem. Geometria z [LOD2](https://tevy.dev/models/street-lamp/v1/lod2.glb), detale włazu i kołnierza z [LOD0](https://tevy.dev/models/street-lamp/v1/lod0.glb). |
| [White Street Bollard](https://tevy.dev/models/white-street-bollard) | tevy | Stalowy słupek z wytarciami farby. Geometria z [LOD2](https://tevy.dev/models/white-street-bollard/v1/lod2.glb), emalia i czerwone pasy z [LOD0](https://tevy.dev/models/white-street-bollard/v1/lod0.glb). |

[Moduł wyposażenia](../cityFittings.js) dopasowuje kształty do polskiej ulicy. Hydrant ma dwie boczne nasady ze srebrnymi pokrywami i ogniwami łańcuszka. Kosz dostał stojak, półokrągły daszek i własny piktogram. Latarnia ma 32 soczewki LED, które gasną po zderzeniu. Słupek ma obniżoną nasadkę i dwa pasy odblaskowe. Są to opracowania do gry. Wymiary oraz wykończenie nie stanowią inwentaryzacji konkretnego egzemplarza.

## Odtworzenie danych

Do zwykłej kompilacji wystarczają gotowe [siatki](../art/fittings.json) i [atlas](../art/osprzet.png). [Skrypt przygotowania](../art/fittings.cjs) służy wyłącznie do odtworzenia tych plików. Używa Node.js 24, Sharp 0.35.6 z projektu i [meshoptimizer 1.3.0](https://www.npmjs.com/package/meshoptimizer/v/1.3.0) na licencji MIT. Biblioteka do upraszczania modeli nie trafia do gry.

Po zainstalowaniu zależności projektu można uruchomić poniższe polecenia z katalogu gry w macOS lub Linuksie. Biblioteka do konwersji zostanie zainstalowana w osobnym katalogu tymczasowym.

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" --no-save --ignore-scripts --no-audit --no-fund meshoptimizer@1.3.0
NODE_PATH="$tools_dir/node_modules" node art/fittings.cjs
```

Skrypt pobiera 16 plików z Poly Haven i cztery z tevy. Przed konwersją weryfikuje sumy SHA-256 wszystkich plików. [Spis plików](../art/fittings-sources.json) zawiera adresy źródłowe i lokalne nazwy. Można też wskazać katalog z plikami pobranymi wcześniej i zapisanymi pod nazwami z kolumny `name`, dopisując ścieżkę jako argument po `art/fittings.cjs`.

Konwersja upraszcza modele Poly Haven i zapisuje pozycje, współrzędne UV oraz indeksy jako liczby 16-bitowe. Atlas 2048 × 512 zawiera cztery pola po 512 × 512. Skrypt łączy mapy `diff`, `arm` i `nor_gl` w pojedynczą teksturę koloru z detalami powierzchni. Wersje skorodowane są mieszane z czystymi.

[Skrypt latarni i słupków](../art/streetLights.cjs) rozpakowuje GLB z pomocą meshoptimizer i dekodera Basis dołączonego do Three.js 0.180.0. Umieszcza wycinki map w wolnych miejscach atlasu i przelicza współrzędne UV. Dzięki temu lampy i słupki korzystają z tego samego materiału co inne obiekty uliczne. Kompilacja gry koduje atlas w WebP.

