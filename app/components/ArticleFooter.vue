<script setup>
const props = defineProps({ dates: Object, sources: Array, illustrationSources: Array, sourcesHeading: String, illustrationsHeading: String })
const firstPublishedLabel = computed(() => props.dates?.firstPublishedLabel ?? 'Data pierwszej publikacji artykułu')
const contentUpdatedLabel = computed(() => props.dates?.contentUpdatedLabel ?? 'Ostatnia aktualizacja treści')
const formatDate = value => value ? value.split('-').reverse().join('.') : ''
const visible = computed(() => props.dates?.firstPublished || props.dates?.contentUpdated || props.sources?.length || props.illustrationSources?.length)
</script>

<template>
  <footer v-if="visible" class="article-footer">
    <div v-if="dates?.firstPublished || dates?.contentUpdated" class="article-dates">
      <span v-if="dates?.firstPublished">
        <template v-if="firstPublishedLabel">{{ firstPublishedLabel }}: 

        </template>
        <time 
          :datetime="dates.firstPublished">
            {{ formatDate(dates.firstPublished) }}
          </time>
        </span>
      <span v-if="dates?.contentUpdated">
        <template v-if="contentUpdatedLabel">{{ contentUpdatedLabel }}: </template>
        <time 
          :datetime="dates.contentUpdated">
            {{ formatDate(dates.contentUpdated) }}
        </time>
        </span>
    </div>
    <section v-if="sources?.length" class="article-sources">
      <h3 v-if="sourcesHeading" class="sources-heading">{{ sourcesHeading }}</h3>
      <ArticleMarkup :nodes="sources" />
    </section>
    <section v-if="illustrationSources?.length" class="article-illustrations">
      <h3 v-if="illustrationsHeading" class="illustrations-heading">{{ illustrationsHeading }}</h3>
      <ArticleMarkup :nodes="illustrationSources" />
    </section>
  </footer>
</template>
