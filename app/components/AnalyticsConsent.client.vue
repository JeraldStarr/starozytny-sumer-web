<script setup>
const production = import.meta.env.PROD && location.origin === 'https://starozytnysumer.pl'
const preview = import.meta.env.DEV
  && ['localhost', '127.0.0.1'].includes(location.hostname)
  && new URLSearchParams(location.search).get('cookies') === '1'
const enabled = production || preview
const key = preview ? 'analytics-consent-preview' : 'analytics-consent'
const measurementId = 'G-ZYQB3VN7V3'
const decision = ref('loading')
let started = production && Boolean(window.gtag)

function startAnalytics() {
  if (!production || started) return
  started = true
  window.dataLayer ||= []
  window.gtag = function () { window.dataLayer.push(arguments) }
  window.gtag('consent', 'default', {
    ...(decision.value === 'yes' ? { analytics_storage: 'granted' } : {}),
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  })
  window.gtag('js', new Date())
  if (decision.value === 'automatic') window.gtag('config', measurementId)
  else window.gtag('config', measurementId, { cookie_domain: 'none' })
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
  document.head.appendChild(script)
}

let disposed = false
onUnmounted(() => { disposed = true })

onMounted(async () => {
  if (!enabled) return
  let choice
  try {
    choice = localStorage.getItem(key)
  } catch {
    // Storage may be blocked by browser settings.
  }
  if (choice === 'yes' || choice === 'no') {
    decision.value = choice
    if (choice === 'yes') startAnalytics()
    return
  }

  const settings = await $fetch('/api/analytics-settings').catch(() => null)
  if (disposed) return
  decision.value = settings?.showPanel === false ? 'automatic' : 'ask'
  if (decision.value === 'automatic') startAnalytics()
  else if (started) location.reload()
})

function choose(choice) {
  try {
    localStorage.setItem(key, choice)
  } catch {
    // Apply the choice for this visit only.
  }
  decision.value = choice
  if (choice === 'yes') startAnalytics()
  else if (started) {
    window['ga-disable-' + measurementId] = true
    for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure'
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=starozytnysumer.pl; Secure'
    }
    location.reload()
  }
}
</script>

<template>
  <div v-if="enabled && decision !== 'loading' && decision !== 'no'" class="cookie-consent">
    <section v-if="decision === 'ask'" aria-labelledby="analytics-title" class="cookie-consent__title">
      <div>
        <strong id="analytics-title">Pliki cookie i prywatność</strong>
        <p class="cookie-consent__text">Czy zgadzasz się na pliki cookie Google Analytics? Pomogą nam sprawdzić, które artykuły są najczęściej czytane.</p>
      </div>
      <div class="cookie-consent__choices">
        <button class="cookie-consent__button" type="button" @click="choose('no')">Odmawiam</button>
        <button class="cookie-consent__button" type="button" @click="choose('yes')">Zgadzam się</button>
      </div>
    </section>
    <button v-else class="cookie-consent__withdraw" type="button" @click="choose('no')">
      {{ decision === 'automatic' ? 'Wyłącz analitykę' : 'Wycofaj zgodę na cookies' }}
    </button>
  </div>
</template>

<style scoped>
.cookie-consent {
  clear: both;
  text-align: center;
  font: 1rem/1.4 Lato, sans-serif;
  color: #4b1818;
}
.cookie-consent__title {
  position: fixed;
  inset: auto 1rem max(1rem, env(safe-area-inset-bottom));
  z-index: 10000;
  max-width: 51rem;
  max-height: 85dvh;
  overflow: auto;
  box-sizing: border-box;
  margin: auto;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem 1.25rem;
  background: linear-gradient(115deg, #fffef9, #faf6e7);
  border: 1px solid #d6bd89;
  border-top: 3px solid var(--accentColor);
  border-radius: 8px;
  box-shadow: 0 4px 24px #32190633;
  text-align: left;
}
.cookie-consent__text { 
  margin: .25rem 0 0;
  font-size: .9375rem;
}
.cookie-consent__choices { 
  display: grid; 
  grid-template-columns: repeat(2, 1fr); 
  gap: .625rem; 
  flex: none; 
}
.cookie-consent__button,
.cookie-consent__withdraw {
  font: inherit;
  cursor: pointer;
  border: none;
}
.cookie-consent__withdraw {
  background: transparent;
  text-decoration: underline;
  font-size: .9375rem;
  padding: .65rem 0;
  color: #77400f;
}
.cookie-consent__withdraw:hover { text-decoration: none; }
.cookie-consent__button {
  min-height: 44px;
  padding: .5rem .875rem;
  border-radius: 5px;
  background: #4b1818;
  color: white;
  font-weight: bold;
  text-decoration: none;
}
.cookie-consent__button:hover { 
  background: #71342a;
}
.cookie-consent__button:focus-visible,
.cookie-consent__withdraw:focus-visible {
  outline: 3px solid #98630a; 
  outline-offset: 3px; 
}
@media (max-width: 46rem) {
  .cookie-consent__title { 
    display: grid; 
    gap: .75rem; 
    padding: .875rem; 
    inset-inline: .5rem; 
    bottom: max(.5rem, 
    env(safe-area-inset-bottom)); 
  }
  .cookie-consent__button { 
    padding-inline: .25rem; 
  }
}
@media print { 
  .cookie-consent { 
    display: none; 
  } 
}
</style>
