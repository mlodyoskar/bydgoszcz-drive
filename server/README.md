# Serwer Bydgoszcz Drive

Do gry we własnym pokoju wystarczy skonfigurowany plik **Bydgoszcz-Drive.html**. Wciśnij **O**, wybierz **Utwórz pokój** i pokaż znajomym kod QR lub wyślij zaproszenie przyciskiem **Kopiuj link**. Goście uruchamiają grę z zaproszenia i nie muszą instalować Node.js.

### Dołączanie telefonem

Panel gry i strona zaproszenia generują QR lokalnie. Zakodowany link zawiera adres serwera i poprawny dziesięcioznakowy kod pokoju po znaku `#`. Pusty formularz generuje link do strony wejściowej. Wklejony adres zewnętrzny nie zmienia docelowego serwera. Na telefonie otwórz link aparatem, wpisz pseudonim i wybierz **Dołącz do gry**. Użyj publicznej konfiguracji HTTPS, ponieważ `127.0.0.1` wskazuje na urządzenie, które otwiera stronę.

Polecenie `npm run test:qr` sprawdza zaproszenia w Chrome. Wariant `WEBKIT=1 npm run test:qr` wymaga WebKit dla bieżącej wersji Playwright. Test renderuje stronę bez dostępu do serwera i odczytuje zrzuty ekranu niezależnym dekoderem. Obejmuje wpisanie kodu, wklejenie adresu, zmianę fragmentu URL i powiększenie na dziewięciu rozmiarach ekranu.

### Profil mobilny 3.5.3

Na telefonach i iPadach strona zaproszenia dodaje do żądań `/join` i `/pack/N` nagłówek `X-Brda-Profile` o wartości `phone1`. Zasady dostępu i protokół pozostają wspólne. Manifest `mobile.json` wskazuje kolejność plików i granice zasobów wewnątrz każdej części. Gra sprawdza sumę SHA-256 przed użyciem części i zwalnia bufor po jej odczytaniu. Tylko obrazy oraz dwie siatki przeznaczone do renderowania mają niższą rozdzielczość. Wysokości terenu, obiekty i graf ruchu są zgodne z wersją komputerową. Bez nagłówka serwer udostępnia pierwotny format `bundle.json`.

`npm run test:mobile` sprawdza wybór profilu, kolejność i kompletność danych oraz obsługę skrzyżowań. `Oszczędzaj pamięć` dodatkowo ogranicza bufor obrazu, tekstury, zasięg widoku i cienie. Znacznik przerwanego startu zawiera tylko czas i jest kasowany po uruchomieniu grafiki.

Po kompilacji polecenie `npm run test:scale` odtwarza spadek do 30 kl./s i sprawdza, czy obraz jest widoczny w tej samej klatce, w której zmienia się rozdzielczość. Wariant `WK=1 npm run test:scale` uruchamia ten test w WebKit.

## Ponowna kompilacja prywatnej kopii

Wszystkie poniższe polecenia uruchom w katalogu głównym projektu, w którym znajduje się `package.json`. Potrzebujesz Node.js 24 i npm. Standardowe `npm run build` bez konfiguracji generuje plik do gry solo. Żeby odbudować wersję online z już działającym serwerem, zachowaj swój prywatny plik poza katalogiem kompilacji. Przy pierwszej kompilacji ze źródeł zaimportuj konfigurację z własnego pliku.

```sh
npm ci
node server/pack.cjs --from "/ścieżka/do/własnego/Bydgoszcz-Drive.html"
npm run build:portal
npm run test:online
```

Polecenie `--from` obsługuje prywatne wydanie z adresem workers.dev. Jeśli w katalogu istnieje już `.env.multiplayer.json`, pomiń import. Narzędzie odmawia nadpisania konfiguracji. Przy tej samej wersji gościa i serwera nie musisz powtarzać wdrożenia.

## Własne wdrożenie

Do uruchomienia nowego serwera użyj świeżego katalogu źródeł. Zastąp przykładowy adres adresem nowego Workera na własnym koncie Cloudflare. Pierwsza część adresu jest nazwą usługi. Przed wdrożeniem sprawdź nazwę i konto wybrane we Wranglerze. W projekcie użyto Wranglera 4.

```sh
npm ci
npx wrangler@4 login
npx wrangler@4 whoami
node server/pack.cjs https://nazwa-gry.twoja-subdomena.workers.dev
npm run build:portal
npx wrangler@4 deploy --config reports/wrangler.json
npm run test:live
```

`build:portal` tworzy prywatny plik HTML dla właściciela, zasoby gościa w `reports/portal` i konfigurację wdrożenia w `reports/wrangler.json`. Na serwer wysyłaj tylko Workera z tym katalogiem zasobów. Po zmianach klienta pamiętaj o odświeżeniu kopii właściciela oraz gościa. Nową, niezgodną wersję protokołu należy oznaczyć w `net/wire.js`.

Do prób lokalnych, również w świeżym katalogu, można użyć `node server/pack.cjs http://127.0.0.1:8787`. Jeśli masz już konfigurację swojego wdrożenia, pomiń ten krok. Poniższe polecenia dotyczą testu na tym samym komputerze.

```sh
BRDA_ORIGIN=http://127.0.0.1:8787 npm run build:portal
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8787 --config reports/wrangler.json
```

W drugim terminalu uruchom `BRDA_ORIGIN=http://127.0.0.1:8787 npm run test:live`. Po próbach odbuduj kopię właściciela poleceniem `npm run build:portal` z właściwą konfiguracją i bez zmiennej `BRDA_ORIGIN`.

## Dostęp i prywatność

- `.env.multiplayer.json` zawiera adres usługi oraz losowy klucz aplikacji do zakładania pokoi. Prywatny HTML zawiera ten sam klucz. Chroń oba pliki. Do wersji dla gości trafia wyłącznie kod gry bez tego klucza. Worker porównuje skrót SHA-256. Dane logowania do konta Cloudflare nie są częścią gry.
- Link zawiera kod pokoju po znaku `#`. Osoba z linkiem może grać, skopiować zaproszenie i udostępnić je dalej. Pokój nie ma publicznej listy. Po zamknięciu ostatniego połączenia kod przestaje działać. Każdy uprawniony gość pobiera na swój komputer zasoby gry, które może zachować.
- Gracze w pokoju widzą pseudonimy, położenie pojazdów w grze, komunikaty i wyniki. Aplikacja nie używa lokalizacji urządzenia. Czat nie jest zapisywany przez serwer w bazie. Klient przechowuje maksymalnie 40 wiadomości do wyjścia z pokoju. Pseudonim i ustawienia garażu są zapamiętywane lokalnie.
- Zgubiony klucz można zastąpić, generując nową konfigurację w świeżym katalogu, wdrażając serwer i przebudowując prywatny plik. Kopie ze starym kluczem utracą możliwość tworzenia pokoi na tej usłudze.

## Jak działa synchronizacja

- Worker sprawdza kod, dostęp do gry gościa i połączenia WebSocket. Każdy pokój ma oddzielną instancję `BrdaRoom` i 16 miejsc z gospodarzem włącznie. Wersje 3.4 i 3.5 używają protokołu `brda.3`. Serwer odrzuca połączenia `brda.1` i `brda.2` z komunikatem o niezgodności wersji. Przed lotem Sokołem wszyscy powinni otworzyć wydanie 3.5, ponieważ klient 3.4 wyświetla lot z plecakiem. Pierwszy gracz jest gospodarzem. Gdy wychodzi, jego rolę przejmuje najdłużej połączony uczestnik.
- `net/wire.js` koduje pozycję i stan pojazdu w 80 bajtach. Serwer nadaje numer gracza i czas. Klienci wygładzają ruch, ograniczają prognozowanie i zerują interpolację po teleportacji. Wątpliwe pakiety są odrzucane. Jazda i lot są symulowane w przeglądarce. Tryb jest przeznaczony do prywatnej zabawy.
- W trybie lotu z napędem (`jetpack`) bit 7 w bajcie 11 oznacza pancerz Sokół. Przy aktywnej zbroi bajty 52 i 53 przenoszą poziomy pracy drugiego i trzeciego stopnia. W trybie swobodnego spadania bajt 52 nadal opisuje nurkowanie. Wartości są rozdzielone według trybu ruchu. Stan zbroi mieści się w dotychczasowym pakiecie 80 bajtów.
- Serwer sprawdza tor ruchu między kolejnymi pozycjami. Pliki `net/hulls.js` i `net/sweep.js` definiują bryły pojazdów oraz wykrywanie pierwszego kontaktu na ziemi i w locie. Kształty są przybliżeniami modeli. Ruch obrotowy między próbkami także jest przybliżany.
- `server/contact.js` oblicza impulsy i obrót obu pojazdów. Obserwatorzy w promieniu 240 m dostają punkt uderzenia i ruch po kontakcie. Serwer odrzuca spóźnione pozycje sprzed zderzenia do pierwszego potwierdzenia, maksymalnie przez 650 ms. Przy dużym opóźnieniu lub wstrzymaniu karty może być widoczna korekta położenia. Teleportacja rozpoczyna nową sekwencję ruchu.
- Gracz, który dołącza w wersji 3.3, dostaje do 2048 ostatnich zmian w otoczeniu. Komunikat otwarcia podaje obsługę zmian w polu `scenery`. Starsi goście widzą tylko znane ich klientowi kategorie. Położenie końcowe krzeseł, desek i drobin szkła może się różnić. Klienci uzgadniają, które elementy zniknęły i w którą stronę ugięły się krzewy.
- Ostatnie 64 zmiany mieszczą się w danych połączenia WebSocket. Gdy historia się wydłuży, proces w pokoju zapisuje jej kopię przez `ctx.storage.kv`. Zapis zawiera współrzędne obiektu, jego rodzaj i ewentualny kierunek ugięcia. Nie zawiera danych o kierowcy ani treści czatu. Serwer usuwa zapis przy wyjściu ostatniego gracza.
- Jazda solo zachowuje osobną historię uszkodzeń. Dołączenie do pokoju podmienia tę warstwę, a wyjście przywraca stan lokalny. Nowo przybyły widzi już odsłonięty przejazd, bez powtórki animacji uderzenia.
- `server/streets.js` wybiera jednego gracza symulującego ruch uliczny w pobliżu grupy. Pozostali odtwarzają stan samochodów, tramwajów i autobusów z aktualizacji wysyłanych do pięciu razy na sekundę. Po utracie źródła gra wraca do własnej symulacji. Różnice wynikające z opóźnień i zmian grupy są możliwe.
- `net/walkWire.js` dołącza do 832 bajtów danych o ruchu po 16 bajtów na każdą z 60 pozycji dla pieszych. Wygląd i proporcje wynikają z tego samego identyfikatora po obu stronach. Dla maksymalnie ośmiu jednoczesnych upadków pakiet zawiera również po 57 bajtów z położeniem stawów i prędkością. Pozostałe upadki są odtwarzane lokalnie z pozycji, fazy i prędkości. Cały pakiet ma najwyżej 2248 bajtów. Wcześniejszy format 832 bajtów nadal jest obsługiwany.
- Kierowca odczuwa kontakt od razu. Serwer sprawdza zgłoszenie względem ostatniego stanu grupy, identyfikatora postaci, odległości i prędkości. Rozsyła zaakceptowane zdarzenia tylko do pozostałych osób w tej samej grupie. Kolejne pakiety korygują różnice pozycji. To współdzielona symulacja klienta przeznaczona do gry ze znajomymi.
- `server/sprint.js` przydziela miejsca na starcie, rozsyła czas startu i oblicza czas mety między dwiema próbkami pozycji. Serwer odrzuca m.in. teleport, zmianę pojazdu lub skrócenie trasy. Wysokie opóźnienie może wpłynąć na wyniki.
- `npm run test:online` wykonuje testy lokalne bez sieci. `npm run test:live` tworzy tymczasowe pokoje na skonfigurowanym serwerze i sprawdza dołączenie, pełny pokój, dostarczanie pozycji, osiem jednoczesnych par zderzeń i ich obserwatorów, czat, ruch drogowy, wspólne pozycje 60 pieszych, zgłoszenie potrącenia przez gościa, zniszczenia, sprint, przejęcie roli gospodarza i zamknięcie pokoju.
