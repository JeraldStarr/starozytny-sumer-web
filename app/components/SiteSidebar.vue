<script setup>
const props = defineProps({ sidebar: { type: Object, required: true } })

const sections = computed(() => [
  { title: 'Co nowego', entries: props.sidebar.news },
  { title: 'Ostatnio aktualizowane', entries: props.sidebar.recentlyUpdated },
  { title: 'Najczęściej odwiedzane', entries: props.sidebar.mostVisited }
].filter(section => section.entries.length))

const linkTitle = 'Proszę kliknąć, aby wyświetlić artykuł'
const formatDate = date => date.split('-').reverse().join('.')
</script>

<template>
  <aside v-if="sections.length" class="site-sidebar" aria-label="Polecane artykuły">
    <img v-if="sidebar.watermark" class="bocznyDingir" :src="sidebar.watermark.src" :alt="sidebar.watermark.alt">
    <section v-for="section in sections" :key="section.title">
      <h2>{{ section.title }}</h2>
      <template v-for="(entry, index) in section.entries" :key="index">
        <time v-if="entry.date" :datetime="entry.date">{{ formatDate(entry.date) }}</time>
        <div class="co_nowego">
          <a :href="entry.url" :title="linkTitle">
            {{ entry.title }}
            <img v-if="entry.image" :src="entry.image.src" :alt="entry.image.alt" loading="lazy">
          </a>
          <div class="czcionka_co_nowego">
            {{ entry.excerpt }}
            <a :href="entry.url" :aria-label="`Więcej o artykule: ${entry.title}`">więcej&gt;&gt;</a>
          </div>
        </div>
      </template>
    </section>
    <img v-if="sidebar.watermark" class="bocznyDingir" :src="sidebar.watermark.src" alt="" loading="lazy">
  </aside>
</template>

<style scoped>
.site-sidebar {
  width: 100%;
}

.site-sidebar h2 {
  margin: 110px 0 25px;
  font-size: 19px;
  font-weight: bold;
  font-style: italic;
  text-align: center;
}

.site-sidebar section:first-of-type h2 {
  margin-top: 25%;
}

.site-sidebar time {
  display: block;
  padding: 12px;
  color: var(--accentColor);
  font-size: 20px;
  text-align: center;
}

@media (max-width: 770px) {
  .site-sidebar {
    display: none;
  }
}
</style>
