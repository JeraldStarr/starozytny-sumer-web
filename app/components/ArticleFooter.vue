<script setup>
const props = defineProps({ dates: Object, sources: String, illustrationSources: String })
const firstPublishedLabel = computed(() => props.dates?.firstPublishedLabel ?? 'Data pierwszej publikacji artykułu')
const contentUpdatedLabel = computed(() => props.dates?.contentUpdatedLabel ?? 'Ostatnia aktualizacja treści')
const formatDate = value => value ? value.split('-').reverse().join('.') : ''
const visible = computed(() => props.dates?.firstPublished || props.dates?.contentUpdated || props.sources || props.illustrationSources)
</script>

<template>
  <footer v-if="visible" class="article-footer">
    <div v-if="dates?.firstPublished || dates?.contentUpdated" class="article-dates">
      <span v-if="dates?.firstPublished"><template v-if="firstPublishedLabel">{{ firstPublishedLabel }}: </template><time :datetime="dates.firstPublished">{{ formatDate(dates.firstPublished) }}</time></span>
      <span v-if="dates?.contentUpdated"><template v-if="contentUpdatedLabel">{{ contentUpdatedLabel }}: </template><time :datetime="dates.contentUpdated">{{ formatDate(dates.contentUpdated) }}</time></span>
    </div>
    <section v-if="sources" class="article-sources">
      <h3 class="sources-heading">Źródła</h3>
      <div v-html="sources"></div>
    </section>
    <section v-if="illustrationSources" class="article-illustrations">
      <h3 class="illustrations-heading">Ilustracje</h3>
      <div v-html="illustrationSources"></div>
    </section>
  </footer>
</template>
