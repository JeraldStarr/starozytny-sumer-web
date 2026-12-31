<script setup>
defineProps({ contactLabel: String })
const privacy = ref(null)
</script>

<template>
  <footer class="linki_dol_strony">
    <a v-if="contactLabel" href="/inne_podstrony/kontakt.html">{{ contactLabel }}</a>
    <button type="button" aria-haspopup="dialog" @click="privacy.showModal()">Polityka prywatności</button>
    <AnalyticsConsent />
    <dialog ref="privacy" aria-labelledby="privacy-title">
      <h2 id="privacy-title">Prywatność i Google Analytics</h2>
      <p>Gdy baner zgody jest wyłączony, Google Analytics automatycznie mierzy odwiedziny z użyciem plików cookie. Aby zatrzymać ten pomiar, wybierz „Wyłącz analitykę” w stopce. Wcześniejsza odmowa pozostaje w mocy.</p>
      <p>Gdy baner jest włączony, dopiero po Twojej zgodzie używamy Google Analytics do pomiaru odwiedzin i popularności artykułów. Google otrzymuje informacje o odwiedzanych stronach, przeglądarce i urządzeniu. Pliki cookie pozwalają rozpoznawać kolejne wizyty.</p>
      <p>Możesz czytać wszystkie artykuły bez zgody. Wybór zapisujemy w pamięci lokalnej przeglądarki do czasu zmiany decyzji lub usunięcia danych witryny.</p>
      <p>Po akceptacji możesz w każdej chwili wybrać „Wycofaj zgodę na cookies” w stopce. Zatrzyma to dalszy pomiar i usunie ciasteczka tej usługi z tej przeglądarki. Dane zebrane wcześniej pozostaną w statystykach.</p>
      <a href="https://policies.google.com/technologies/partner-sites?hl=pl">Jak Google wykorzystuje dane</a>
      <form method="dialog"><button>Zamknij</button></form>
    </dialog>
  </footer>
</template>

<style scoped>
footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  border-top: 1px solid #d6bd89;
  padding: .5rem 0;
  font: .9375rem/1.4 Lato, sans-serif;
}
footer > a, footer > button, footer > :deep(.cookie-consent) {
  padding: 0 .875rem;
}
footer > button, footer > :deep(.cookie-consent:has(.cookie-consent__withdraw)) {
  border-inline-start: 1px solid #d6bd89;
}
footer > a, footer > button {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #77400f;
}
button {
  background: transparent;
  border: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
button:hover { text-decoration: none; }
dialog {
  max-width: min(32rem, 80vw);
  background: #fffaf0;
  color: #4b1818;
  border: 1px solid #c39733;
  border-radius: .5rem;
  font-size: 1rem;
}
dialog::backdrop { background: #28150966; }
dialog a { color: #77400f; }
form { margin-top: 1rem; text-align: right; }
@media (max-width: 36rem) {
  footer { flex-direction: column; }
  footer > button, footer > :deep(.cookie-consent:has(.cookie-consent__withdraw)) { border: none; }
}
</style>
