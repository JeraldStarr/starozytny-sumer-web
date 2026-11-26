# Starożytny Sumer — frontend

Wymagany Node.js 24 (`nvm install && nvm use`).

```sh
npm ci
cp .env.example .env
npm run dev
```

Uruchom najpierw CMS. Otwórz http://localhost:3000/podstrony/podstrony_poziom_1_miasta/ur.html.
Nuxt pobiera opublikowany artykuł przez GraphQL po stronie serwera. Token NUXT_STRAPI_TOKEN pozostaje prywatny. Brak cache treści: odświeżenie strony pobiera aktualną publikację bez przebudowy.

`npm run build` buduje SSR, `npm start` uruchamia wynik.

Pierwsza migracja obejmuje Ur, oryginalne style, fonty i ilustracje oraz menu Vue pobierane ze Strapi. Pozostałe adresy z menu oczekują migracji i zwracają 404. Strona główna pobiera artykuł ze Strapi o ścieżce `/`. Nie przeniesiono jeszcze starej wyszukiwarki, dodatkowych paneli bocznych i lightboxa jQuery. Obrazy otwierają się przez zwykłe odnośniki. Treść HTML jest sanitowana na serwerze.

Ilustracje istniejącej strony są na razie wersjonowane w public/grafika; nowe uploady Strapi wymagają publicznego URL CMS na produkcji.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.

## Treści z edytora

API pobiera `bodyHtml` oraz komponenty `breadcrumbs { label href }`. Ścieżka nawigacji powstaje z listy `breadcrumbs`. Nuxt pobiera opublikowane menu główne z pola GraphQL `mainMenu` w tym samym żądaniu co artykuł. Przy wdrożeniu uruchom najpierw CMS z modelem menu, a potem zaktualizowany frontend. Token pozostaje po stronie serwera. HTML z edytora nadal podlega sanitacji. Dopuszczony jest wyłącznie styl szerokości ilustracji; skrypty i obsługa zdarzeń są usuwane.

`NUXT_STRAPI_MEDIA_URL` to publiczny adres CMS dla względnych `/uploads/` (lokalnie http://localhost:1337, na produkcji np. https://cms.starozytnysumer.pl). Zmiana nie dotyczy dawnych `/grafika/`. Ilustracje formatujemy istniejącymi klasami z `public/css/pictures.css`.

Strona główna `/` i alias `/index.html` używają wspólnego `ArticlePage.vue`, podobnie jak inne artykuły. Canonical strony głównej wskazuje `/`.

## Stopka artykułu

`ArticleFooter.vue` renderuje pola `dates { firstPublished contentUpdated }`, `sources` i `illustrationSources`, używając dotychczasowych klas `article-footer`, `article-dates`, `article-sources`, `article-illustrations`. Daty mają format DD.MM.RRRR i znacznik `time datetime`. HTML źródeł jest oczyszczany na serwerze. Nagłówki sekcji powstają w Vue; nie wpisuj ich w polach CMS. Puste sekcje są ukryte. Publikacje sprzed migracji nadal renderują starą stopkę wewnątrz treści; migracja szkicu usuwa ją przed ponowną publikacją, co zapobiega duplikacji.

Opisy dat są edytowalne w sekcji Daty: `firstPublishedLabel` (Opis daty pierwszej publikacji) i `contentUpdatedLabel` (Opis daty aktualizacji). Domyślnie mają dotychczasowe brzmienie. Wpisuj je bez końcowego dwukropka — Nuxt dodaje go automatycznie. Pusty opis oznacza wyświetlenie samej daty. Zmiana opisu wymaga publikacji artykułu, bez przebudowy frontendu.

Nagłówki `h1` i `h2` otrzymują automatyczne podkreślenie CSS zgodne ze starym `hr.podkreslenie`. Jeśli bezpośrednio po nagłówku jest już `hr`, nie powstaje dodatkowa linia. Linie poziome wstawiane z CKEditora bez klasy również mają obramowanie `1px solid lightgray`. HTML zapisany w CMS nie jest zmieniany.

## Znak wodny

`ArticleWatermark.vue` renderuje obraz jako `img.malyDingir` z alt z komponentu Strapi `watermark { alt image { url alternativeText } }`. API oczyszcza HTML, rozdziela treść po wstępie i normalizuje adres mediów. `ArticlePage.vue` wstawia znak pomiędzy te części. Bez komponentu wyświetla dotychczasowy HTML, zapewniając zgodność ze starymi publikacjami. Wygląd pozostaje w `public/css/watermarks.css`.

`footerWatermark` to niezależny końcowy znak wodny. `ArticleWatermark.vue` w wariancie `footer` używa starej klasy `dingir`. Treść jest dzielona za ostatnim blokiem `gora_strony`, aby znak pozostał przed datami również w starszych artykułach z bibliografią w treści. Bez takiego bloku znak trafia przed `ArticleFooter.vue`.
