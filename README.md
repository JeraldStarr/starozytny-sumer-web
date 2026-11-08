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

Pierwsza migracja obejmuje Ur, oryginalne style, fonty i ilustracje oraz menu Vue. Pozostałe adresy z menu oczekują migracji i zwracają 404. Strona główna pobiera artykuł ze Strapi o ścieżce `/`. Nie przeniesiono jeszcze starej wyszukiwarki, dodatkowych paneli bocznych i lightboxa jQuery. Obrazy otwierają się przez zwykłe odnośniki. Treść HTML jest sanitowana na serwerze.

Ilustracje istniejącej strony są na razie wersjonowane w public/grafika; nowe uploady Strapi wymagają publicznego URL CMS na produkcji.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.

## Treści z edytora

API pobiera `bodyHtml` oraz komponenty `breadcrumbs { label href }`. Nawigacja powstaje w Vue z danych; stary HTML jest fallbackiem dla jeszcze nieopublikowanej migracji. Token pozostaje po stronie serwera. HTML z edytora nadal podlega sanitacji. Dopuszczony jest wyłącznie styl szerokości ilustracji; skrypty i obsługa zdarzeń są usuwane.

`NUXT_STRAPI_MEDIA_URL` to publiczny adres CMS dla względnych `/uploads/` (lokalnie http://localhost:1337, na produkcji np. https://cms.starozytnysumer.pl). Zmiana nie dotyczy dawnych `/grafika/`. Ilustracje formatujemy istniejącymi klasami z `public/css/pictures.css`.

Strona główna `/` i alias `/index.html` używają wspólnego `ArticlePage.vue`, podobnie jak inne artykuły. Canonical strony głównej wskazuje `/`.
