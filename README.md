# Starożytny Sumer — frontend

## Architektura serwisu

Serwis składa się z dwóch aplikacji. **Nuxt** (`starozytny-sumer-web`) wyświetla strony czytelnikom. **Strapi** (`starozytny-sumer-cms`) udostępnia panel redakcyjny, przechowuje treści i obsługuje zapytania GraphQL.

### Skąd strona pobiera dane?

Strzałki ciągłe pokazują, kto wysyła żądanie i dokąd. Linie przerywane wskazują, które aplikacje korzystają z Node.js i npm.

```mermaid
flowchart TB
    browser["Przeglądarka czytelnika"]
    editor["Przeglądarka redaktora"]
    subgraph web["starozytny-sumer-web"]
        page["Nuxt 4 i Vue 3<br/>Renderowanie strony"]
        api["Nitro<br/>GET /api/article"]
        page -->|"Ścieżka artykułu"| api
    end
    subgraph cms["starozytny-sumer-cms"]
        panel["Panel Strapi<br/>React i CKEditor 5"]
        backend["Strapi 5"]
        files["Pliki Media Library<br/>public/uploads"]
        panel -->|"Edycja i publikacja"| backend
        backend -->|"Zapis plików"| files
    end
    browser -->|"Adres strony"| page
    editor -->|"/admin"| panel
    api -->|"GraphQL POST /graphql"| backend
    backend -->|"Odczyt i zapis treści"| db[("SQLite lub PostgreSQL")]
    browser -->|"Pobieranie obrazów"| files
    tools["Node.js 24 i npm"] -.-> web
    tools -.-> cms
```

1. Nuxt ustala ścieżkę artykułu na podstawie adresu strony. Dla strony głównej i adresu `/index.html` używa ścieżki `/`.
2. Podczas pierwszego wejścia Nuxt renderuje stronę na serwerze (SSR). Komponent `ArticlePage.vue` pobiera dane przez [GET /api/article](server/api/article.get.ts). Serwer Nuxta wysyła do Strapi zapytania GraphQL o opublikowany artykuł, menu, panel boczny i ustawienia serwisu.
3. Nuxt oczyszcza HTML, przygotowuje adresy mediów i zwraca stronę czytelnikowi. Przeglądarka pobiera ilustracje bezpośrednio z publicznego adresu mediów.

Po opublikowaniu artykułu w Strapi wystarczy odświeżyć stronę. Zmiana treści nie wymaga ponownego budowania frontendu.

### Środowisko i zależności

| Element | Rola w projekcie |
| --- | --- |
| Node.js 24 | Uruchamia serwer Nuxta i aplikację Strapi. |
| npm | Instaluje zależności i uruchamia skrypty każdego repozytorium. Każda aplikacja ma własne `package.json` i `package-lock.json`. |
| Nuxt, Vue i Vue Router | Obsługują adresy stron, renderowanie HTML i interakcje w przeglądarce. |
| Nitro | Obsługuje serwerowe API Nuxta i komunikację ze Strapi. |
| `sanitize-html` i `htmlparser2` | Oczyszczają i analizują HTML artykułów po stronie serwera. |
| Strapi i wtyczka GraphQL | Udostępniają opublikowane treści frontendowi. |
| React i CKEditor 5 | Obsługują panel administracyjny i edycję treści w CMS. |
| SQLite lub PostgreSQL | Strapi domyślnie korzysta z SQLite. Do pracy z PostgreSQL służy ustawienie `DATABASE_CLIENT=postgres` w CMS. |

Wersje bezpośrednich zależności frontendu znajdziesz w [package.json](package.json).

## Połączenie z CMS

Ustawienia frontendu znajdziesz w [.env.example](.env.example). W środowisku lokalnym skopiuj je do `.env` podczas pierwszego uruchomienia.

| Zmienna | Przeznaczenie | Wartość lokalna |
| --- | --- | --- |
| `NUXT_STRAPI_URL` | Adres Strapi dostępny z serwera Nuxta. Nuxt dodaje do niego `/graphql`. | `http://127.0.0.1:1337` |
| `NUXT_STRAPI_TOKEN` | Token dostępu do GraphQL używany wyłącznie na serwerze. | Pusty, jeśli CMS pozwala na publiczny odczyt wymaganych danych. |
| `NUXT_STRAPI_MEDIA_URL` | Adres dostępny z przeglądarki, używany dla plików z Media Library pod `/uploads/`. | `http://localhost:1337` |

W produkcji publicznym adresem mediów może być np. `https://cms.starozytnysumer.pl`. Jeśli tekst strony się wyświetla, ale brakuje ilustracji, sprawdź, czy przeglądarka może otworzyć adres obrazu.

Katalog `public/grafika` zawiera grafiki interfejsu używane w CSS oraz obrazy dla danych startowych strony głównej i artykułu o Ur. Nowe ilustracje dodawaj w Strapi przez **Media Library**.

## Uruchamianie lokalne

Projekt wymaga Node.js 24. Polecenia wykonuj w katalogu głównym repozytorium `starozytny-sumer-web`. Najpierw uruchom CMS w osobnym terminalu.

### Pierwsze uruchomienie

Jeśli korzystasz z nvm, polecenie `nvm install` zainstaluje i aktywuje wersję Node.js wskazaną w pliku `.nvmrc`.

```sh
nvm install
npm ci
cp .env.example .env
npm run dev
```

### Kolejne uruchomienia

W nowym terminalu wybierz wersję Node.js z `.nvmrc` i uruchom serwer deweloperski.

```sh
nvm use
npm run dev
```

Otwórz [stronę główną](http://localhost:3000/).

W trybie deweloperskim otwórz [podgląd banera cookies](http://localhost:3000/?cookies=1).
Podgląd działa również na 127.0.0.1. Zapisuje decyzję lokalnie, bez ładowania Google Analytics.
Aby powtórzyć pierwszą wizytę, usuń z localStorage klucz `analytics-consent-preview` i odśwież stronę.

## Uruchomienie wersji produkcyjnej

`npm run build` buduje aplikację w katalogu `.output/`. Polecenie `npm start` uruchamia zbudowany serwer Nuxta.

### Baner Google Analytics

W Strapi w „Ustawieniach serwisu” zmień „Pokazuj baner zgody na Google Analytics” i opublikuj ustawienia.
Przy kolejnym załadowaniu strony bez zapisanej decyzji domyślnie pojawi się baner.
Po wyłączeniu banera GA4 uruchamia się automatycznie ze standardowymi cookies, jak w starej wersji serwisu. Ten tryb nie zapisuje zgody użytkownika. Przed włączeniem pomiaru zapewnij wymagane zgody.
Odwiedzający może wyłączyć pomiar w stopce. Wcześniejsze zgody i odmowy pozostają w mocy.
Brak ustawienia lub niedostępność CMS oznacza włączony baner. Podgląd lokalny symuluje oba warianty bez wysyłania danych do Google.
