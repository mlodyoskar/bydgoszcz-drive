# Bydgoszcz Drive 3.2.1 · wyniki prób

## Płynność

Porównanie lokalnych wersji 3.1 i 3.2.1 w Chrome 159 na Apple M5, w ustawieniu **Wysoka** i przy skali ekranu 1. Przeglądarka pracowała w trybie bezokienkowym z odświeżaniem około 60 Hz. W obu wersjach użyto tych samych punktów startowych i sekwencji sterowania. Każdy pomiar nastąpił po 38 klatkach na ustabilizowanie sceny. Przy 1152 × 720 zmierzono po 216 klatek w dziewięciu scenach, przy 1920 × 1080 po 126 w ośmiu scenach.

W obu rozdzielczościach średnia z pomiarów po zaokrągleniu wyniosła **60 kl./s** w obu wersjach. Przy takim limicie można ocenić utrzymanie tempa 60 kl./s. Nie da się na tej podstawie wyznaczyć maksymalnej liczby klatek na innym sprzęcie.

Poniższa tabela dotyczy 1920 × 1080. Kolumny z czasem podają 95. percentyl odstępu między końcami klatek. Mniejsza liczba oznacza płynniejszy przebieg. Ostatnia kolumna pokazuje względną zmianę liczby trójkątów raportowanej przez silnik z uwzględnieniem dodatkowych przebiegów, w tym cieni i odbić.

| Scena | 3.1 w ms | 3.2.1 w ms | Trójkąty |
| --- | ---: | ---: | ---: |
| Górzyskowo, Kossaka | 17,5 | 18,3 | −37% |
| Stary Rynek | 17,9 | 17,8 | −30% |
| Pas 08, przyspieszenie z nitro | 18,0 | 18,4 | +10% |
| Przejazd przez most | 18,5 | 18,2 | −24% |
| Niski lot | 20,7 | 20,4 | −16% |
| Wysoki lot | 18,0 | 18,2 | −20% |
| Górzyskowo o zmierzchu | 17,8 | 17,8 | −20% |
| Niemcz w deszczu | 18,0 | 18,1 | +1% |

W końcowej próbie Full HD obie wersje osiągnęły 60,01 kl./s. Średni czas wykonania kodu klatki na procesorze wzrósł z 2,93 do 3,09 ms. We wcześniejszym przebiegu wynosił odpowiednio 2,78 i 3,12 ms. Odczyty silnika dla wszystkich przebiegów renderowania dały średnio 2,14 mln trójkątów na klatkę wobec 2,77 mln przed zmianami. Pełne załadowanie najdalszej warstwy po teleportacji trwa dłużej.

Powtórka przy 1920 × 1080 z włączonym dźwiękiem objęła pięć scen. Po 38 klatkach rozgrzewki zmierzono po 211 klatek w każdej scenie. Obie wersje osiągnęły średnio 60 kl./s po zaokrągleniu. Na rynku w deszczu 95. percentyl czasu klatki wyniósł 18,0 ms w 3.2.1 wobec 18,2 ms w 3.1. Powtórzenie z gotowego pliku 3.2.1 dało w tej scenie 17,8 ms i średnią 60,01 kl./s dla pięciu scen.

W osobnym porównaniu pamięci między wersjami 3.1 i 3.2.0 przy 1600 × 900 po powrocie na Kossaka dane w buforach przeglądarki zajmowały około 440 MB wobec 419 MB wcześniej. Na rynku było to około 457 MB wobec 430 MB. Porównano odczyty po wymuszonym sprzątaniu pamięci w dwóch powtórzeniach trasy przez sześć miejsc. Są to dane buforów strony, bez pełnego użycia pamięci karty graficznej.

### Jak odtworzyć pomiar

W archiwum źródeł w `docs/pomiary` znajdują się surowe odczyty obu wersji w Full HD oraz wyniki wersji 3.2.1 w mniejszej rozdzielczości i z dźwiękiem. Wynik zależy od obciążenia komputera, sterownika oraz odświeżania wyświetlacza.

W katalogu źródeł uruchom `npm ci`, potem `npm run build`. Wymagany jest lokalny Chrome. Skrypt wybiera ustawienie wysokie i przejeżdża tę samą trasę ze stałym krokiem symulacji. Rzeczywisty czas klatek mierzy niezależnie od kroku gry. Zgłasza błąd, gdy przeglądarka zwróci wyjątek lub błąd WebGL. Wyniki w formacie JSON zapisuje w katalogu `reports`.

```sh
npm run test:perf
npm run test:perf -- small
npm run test:perf -- audio
```

Porównując wersje, można podać inną kompilację z trybem diagnostycznym jako drugi argument, np. `npm run test:perf -- full ../poprzednia/Bydgoszcz-Drive.html`. Przed kolejnym uruchomieniem tego samego profilu skopiuj jego wyniki, ponieważ kolejny pomiar zastępuje plik.

## Piesi

- `npm run test:people` sprawdza trzy warianty szczegółowości, zakresy indeksów, proporcje, przekazanie pędu, cofanie i trafienie poza środkiem. Przy lekkim potrąceniu postać ustępuje, mocniejszy kontakt uruchamia symulację stawów. Powrót na nogi wymaga wolnego miejsca.
- Najbliższy model postaci ma 9628 trójkątów, dwa dalsze odpowiednio 1813 i 274. Testy obejmują ruch powiek i kierunek spojrzenia dla stu wariantów postaci. Sprawdzają też chwyt torby i parasola, wypuszczenie przedmiotu, jego zatrzymanie na ziemi oraz stan dłoni po odzyskaniu równowagi.
- Dźwięki kroków powstają w grze na podstawie fazy chodu. Próby sprawdzają oba kanały stereo, odstępy między krokami, wyciszenie podczas pauzy, zmianę powierzchni i tłumienie w kabinie.
- Próby mechaniki na płaskiej nawierzchni obejmują 27 kombinacji prędkości i tempa 30, 60 oraz 144 kl./s. Dodatkowe 25 prób sprawdza ścianę, drzewo, barierkę, zaparkowany samochód i usunięty obiekt. Test w terenie obejmuje 240 symulacji na 12 obszarach i 28 728 klatek. Są to wymuszone scenariusze testowe.
- 288 scenariuszy hamowania sprawdza każdą z trzech osobówek i koparkę. Obejmują jazdę do przodu, cofanie oraz rozpoczynanie hamowania 0,22, 0,88 i 1,35 s po kontakcie. Zarejestrowano 282 upadki z powrotem do pozycji stojącej i sześć bocznych otarć z zachwianiem. Test porównuje punkty stawów z uproszczonymi bryłami pojazdów. Nie gwarantuje braku przenikania ubrania w każdym kadrze.
- Test wszystkich 98 celów teleportacji uruchomił łącznie 4251 postaci w kolejnych scenach. Pas lotniczy pozostaje wolny. W próbie z ruchem w Niemczu samochód zatrzymał się około 1,51 m przed pieszym i ruszył po zwolnieniu drogi.
- Model ma ograniczenia prędkości, tłumienie po uderzeniu i uproszczone kształty kolizyjne. Ubrania mogą miejscami przenikać przy skrajnej pozie. Przechodnie pojawiają się w otoczeniu graczy, bez stałej symulacji każdej ulicy poza tym obszarem.

## Pokój online

- `npm run test:online` sprawdza lokalnie reguły pokoju i kolizje wszystkich rodzajów pojazdów. `npm run test:live` wymaga własnego skonfigurowanego serwera.
- Pełny pokój sprawdzono przy użyciu klientów testowych. W próbie 16 połączeń wysłano 288 pozycji i potwierdzono 4320 doręczeń. Sprawdzono też osiem par jednoczesnych kontaktów pojazdów, wspólny stan 60 pieszych i przekazanie zgłoszenia kolizji pozostałym 15 uczestnikom.
- Test pauzy sprawdza, czy pojazd kierowcy przeglądającego mapę stanowi nieruchomą przeszkodę dla symulacji ruchu. Powrót do jazdy zachowuje prędkość sprzed otwarcia mapy.
- W jednej próbie po włączeniu deszczu obie sesje pokazały te same 39 parasoli w centrum i 29 na Kossaka. W kolejnej było ich odpowiednio 39 i 24. Liczba zależy od aktualnego składu grupy. Potwierdzono upuszczenie torby i parasola oraz puste dłonie po podniesieniu się. Ruch przedmiotu po odłączeniu od dłoni jest efektem lokalnym i może różnić się między graczami.
- Dwie sesje przeglądarki na tym samym Macu połączone przez internet sprawdziły wspólną jazdę, zmianę obszaru, upadek i podnoszenie się postaci. Powtórzono próbę z opóźnieniem 65 ms w każdym kierunku. W odrębnym teście zaproszenia wykorzystano Chrome i WebKit.
