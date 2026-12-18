# Materiały elewacji i dachów

Atlasy [art/elewacje.png](../art/elewacje.png) i [art/dachy.png](../art/dachy.png) zawierają opracowane na potrzeby gry skany udostępnione przez Poly Haven na zasadach [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). [Strona licencyjna Poly Haven](https://polyhaven.com/license) potwierdza możliwość modyfikacji i redystrybucji materiałów z grą, również komercyjną.

| Materiał | Autorzy | Zastosowanie w grze |
| --- | --- | --- |
| [Red Brick](https://polyhaven.com/a/red_brick) | Rob Tuytel | Klinkier |
| [Brick Wall 09](https://polyhaven.com/a/brick_wall_09) | Matterfield i Rob Tuytel | Cegła czerwona i wariant jasny |
| [Brick Wall 02](https://polyhaven.com/a/brick_wall_02) | Dimitrios Savva | Mury zabytkowe i cegła kominowa |
| [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) | Amal Kumar | Malowany tynk |
| [White Stucco 02](https://polyhaven.com/a/white_stucco_02) | Dimitrios Savva | Ziarno tynku na bliskich elewacjach |
| [Roof Tiles](https://polyhaven.com/a/roof_tiles) | Stephan Seeliger | Dachówka ceramiczna |
| [Grey Roof Tiles 02](https://polyhaven.com/a/grey_roof_tiles_02) | Rob Tuytel | Dachówka grafitowa |

Mapy koloru zostały skorygowane tonalnie i połączone z mapami okluzji otoczenia. W atlasie elewacji dwie składowe map normalnych OpenGL zapisano w dolnym rzędzie ze wstępną konwersją do sRGB. Każde pole ma 640 × 640 pikseli i ośmiopikselowy margines z zawiniętymi krawędziami. Blacha, deski i granit pochodzą z wcześniejszego generatora materiałów gry.

W atlasie dachów relief z map normalnych włączono do koloru, ograniczono przebarwienia grafitowej dachówki i dopasowano skalę krycia. Trzy pola mają po 512 × 512 pikseli z dziesięciopikselowym marginesem.

Drobnoziarnisty tynk w [art/tynk.png](../art/tynk.png) korzysta ze skanu White Stucco 02 na licencji [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Pole o szerokości 1,8 m ma 768 pikseli. R i G zawierają dwie składowe mapy normalnych OpenGL. B łączy lokalne różnice jasności z okluzją otoczenia. Do odtworzenia tekstury służy polecenie `node art/tynk.cjs KATALOG_MAP` z trzema wymienionymi niżej plikami 1K. W czasie gry wszystkie dane pochodzą z gotowego pliku HTML.

## Pliki źródłowe

Sumy SHA-256 dotyczą niezmienionych materiałów 1K pobranych z CDN Poly Haven. Gra korzysta wyłącznie z lokalnie spakowanych atlasów.

| Plik źródłowy | SHA-256 |
| --- | --- |
| [white_stucco_02_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/white_stucco_02/white_stucco_02_diff_1k.jpg) | `1bd4c13b65d5a56615ef14d077f39b8907a71ea7cea6c2414cf55f900d03adbc` |
| [white_stucco_02_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/white_stucco_02/white_stucco_02_ao_1k.jpg) | `d62f66544379e3099781e6ec63be7e64f9064512501fd450ceb0bc837aa93277` |
| [white_stucco_02_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/white_stucco_02/white_stucco_02_nor_gl_1k.jpg) | `539f968b2e74f111e5c4624151c1313725f9e2234b87462f8c0793513bdee669` |
| [red_brick_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/red_brick/red_brick_diff_1k.jpg) | `6dea3a2b5a3185ff48d299d182c405a9f787129d79677792db6de4afd81c47f6` |
| [red_brick_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/red_brick/red_brick_ao_1k.jpg) | `cce94207a108753618c7b44fd8298eef0390764235529c8fbff3d92f2075d48b` |
| [red_brick_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/red_brick/red_brick_nor_gl_1k.jpg) | `99bd2c60dfdb02b011cc3551bd9ab51d9b0be2807e3ba8f7a53c8a4c945b2f87` |
| [brick_wall_09_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_09/brick_wall_09_diff_1k.jpg) | `7d42d3c1de8cd5c37cae15644e733040e7165ec7ee961fc9a8656271409d6e4b` |
| [brick_wall_09_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_09/brick_wall_09_ao_1k.jpg) | `90641e9198f679542cb31b06f538112f4bf9de7f077ce216296f08e44d808ae9` |
| [brick_wall_09_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_09/brick_wall_09_nor_gl_1k.jpg) | `5c66ecb5e97204ae81a5080c3550cf40f4ac8ea5c7566690b15986522f0fc2ce` |
| [brick_wall_02_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_02/brick_wall_02_diff_1k.jpg) | `e80aad85ff49b70af5e554d28adf1009adca409fe5d89c2647595254f972df9c` |
| [brick_wall_02_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_02/brick_wall_02_ao_1k.jpg) | `341e32fee24346491e99cbb1ec2b4b2069acf57ef72ed678c9afcc5fad0636eb` |
| [brick_wall_02_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/brick_wall_02/brick_wall_02_nor_gl_1k.jpg) | `ee1d7b11786a6c26245c02d6041aef0cda03431fc06a7509111575ce12bf422c` |
| [painted_plaster_wall_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_diff_1k.jpg) | `440310f05af089f2c93353167573403cbc3f805948203237b5d26431eeb9e19c` |
| [painted_plaster_wall_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_ao_1k.jpg) | `4f2080ec7cf0f30b3947c54e707507802acb1b4247afc8cdd35f60d34b54e4a0` |
| [painted_plaster_wall_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/painted_plaster_wall/painted_plaster_wall_nor_gl_1k.jpg) | `8eb01647d126eb5341e2c325821ad48c8ca11349dbef53447c95422c5d91cc9d` |
| [roof_tiles_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/roof_tiles/roof_tiles_diff_1k.jpg) | `1b30c1f0a9d3f761afb1354d95b36990fc670fac5f811889af8cb2ab682c8e66` |
| [roof_tiles_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/roof_tiles/roof_tiles_ao_1k.jpg) | `2127ba0805214ea95a0ea454624d163bce497e947ef0f99bb337cd810b54fc60` |
| [roof_tiles_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/roof_tiles/roof_tiles_nor_gl_1k.jpg) | `1eb4e911e3d1b38c7c3b06bdecb6fde5f9646dca5498caf67ffa651cb6cb8d8c` |
| [grey_roof_tiles_02_diff_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/grey_roof_tiles_02/grey_roof_tiles_02_diff_1k.jpg) | `3f001b2f07b5b1f4f8475187ed8fde2699319b15dfcf72ea4741570679560fe7` |
| [grey_roof_tiles_02_ao_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/grey_roof_tiles_02/grey_roof_tiles_02_ao_1k.jpg) | `a1128ea1f04430f6ae8f24c9d76078bef33b37a7d7956d4c50915eb213dbcb5a` |
| [grey_roof_tiles_02_nor_gl_1k.jpg](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/grey_roof_tiles_02/grey_roof_tiles_02_nor_gl_1k.jpg) | `94a3f9eebe085b0df60efb34dff132caf85bc77b66c8d50c44404cdcbc5c67e7` |

## Zdjęcia poglądowe

[Fasada bydgoskiego ratusza](https://www.bydgoszcz.pl/aktualnosci/tresc/decyzje-podatkowe-komunikat/), [widok od strony placu](https://www.bydgoszcz.pl/fileadmin/multimedia/aktualnosci/zzz_pojedyncze_R/csm_urzad_miasta_2024.jpg), [balkony przy Strzeleckiej](https://adresowo.pl/o/mieszkanie-bydgoszcz-gorzyskowo-ul-strzelecka-3-pokojowe-k9d6y7) i [zabudowa przy Gersona](https://adresowo.pl/o/g8m8q0) pomogły w modelowaniu detali. Zdjęcia poglądowe nie wchodzą w skład gry i nie podlegają powyższej licencji CC0.

Wzory malowania, napisy i detale balkonów osiedla Górzyskowo opracowano na podstawie zdjęć poglądowych Bydgoskiej Spółdzielni Mieszkaniowej. Kształty i oznaczenia w grze są interpretacją.

- [Kossaka 35](https://www.bsm.bydgoszcz.pl/budynek/kossaka-35/), [Kossaka 45](https://www.bsm.bydgoszcz.pl/budynek/kossaka-45/), [Kossaka 47](https://www.bsm.bydgoszcz.pl/budynek/kossaka-47/), [Kossaka 49](https://www.bsm.bydgoszcz.pl/budynek/kossaka-49/)
- [Gersona 1](https://www.bsm.bydgoszcz.pl/budynek/gersona-1/), [Gersona 2](https://www.bsm.bydgoszcz.pl/budynek/gersona-2/), [Gersona 3](https://www.bsm.bydgoszcz.pl/budynek/gersona-3/), [Gersona 4](https://www.bsm.bydgoszcz.pl/budynek/gersona-4/), [Gersona 5](https://www.bsm.bydgoszcz.pl/budynek/gersona-5/), [Gersona 6](https://www.bsm.bydgoszcz.pl/budynek/gersona-6/)
- [Grobla 8](https://www.bsm.bydgoszcz.pl/budynek/grobla-8/)

Na zdjęciu przypisanym do [Kossaka 51](https://www.bsm.bydgoszcz.pl/budynek/kossaka-51/) widnieje numer 45. Kolory i detale pod numerem 51 są przybliżeniem na podstawie zabudowy tego samego [zespołu mieszkaniowego](https://www.bsm.bydgoszcz.pl/historia-bydgoskiej-spoldzielni-mieszkaniowej/).
[Plan sytuacyjny BSM dla Kossaka, Gersona i Grobli](https://www.bsm.bydgoszcz.pl/wp-content/uploads/2022/03/gersona2-4-6_kossaka45-47-51_gr8.pdf) posłużył do odczytania sześciu wejść do Kossaka 51. Cztery wychodzą na ulicę, pozostałe dwa na podwórze. Uwzględniono osobne wiatrołapy, piony okienne i podziały elewacji. Rozstaw wejść jest przybliżony. Stopnie, oświetlenie, poręcze i wykończenie zostały wymodelowane na potrzeby gry. Pliku planu ani zdjęć ze strony spółdzielni nie ma w dystrybucji.
