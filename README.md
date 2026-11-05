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

Pierwsza migracja obejmuje Ur, oryginalne style, fonty i ilustracje oraz menu Vue. Pozostałe adresy z menu oczekują migracji i zwracają 404. Strona główna jest tymczasowym odnośnikiem do Ur. Nie przeniesiono jeszcze starej wyszukiwarki, dodatkowych paneli bocznych i lightboxa jQuery. Obrazy otwierają się przez zwykłe odnośniki. Treść HTML jest sanitowana na serwerze.

Ilustracje istniejącej strony są na razie wersjonowane w public/grafika; nowe uploady Strapi wymagają publicznego URL CMS na produkcji.

## Uruchomienie w przygotowanym środowisku

W tym katalogu wykonaj `./run-local.sh`. Dołączona, ignorowana przez Git kopia Node.js 24 znajduje się w `.runtime/`. Po sklonowaniu repozytorium na innym komputerze zainstaluj Node.js 24 i użyj `npm ci` oraz `npm run dev`.
