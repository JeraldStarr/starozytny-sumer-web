<script setup>
import { data } from '../menu-data.js'
const route = useRoute()
const menuOpen = ref(false)
const articlePath = computed(() => route.path === '/index.html' ? '/' : route.path)
const { data: article, error } = await useFetch('/api/article', { query: { path: articlePath } })
if (error.value) throw createError({ statusCode: error.value.statusCode || 503, statusMessage: error.value.statusCode === 404 ? 'Nie znaleziono artykułu' : 'Nie można pobrać artykułu z CMS' })
useSeoMeta({ title: () => article.value?.title, description: () => article.value?.description, ogTitle: () => article.value?.title, ogDescription: () => article.value?.description, ogType: 'article' })
useHead(() => ({ link: [{ rel: 'canonical', href: `https://starozytnysumer.pl${article.value?.path || route.path}` }] }))
</script>
<template>
  <div id="calosc" v-if="article">
    <div id="NAGLOWEK">
      <button 
        class="hamburger" 
        :class="{ hamburgerClicked: menuOpen }" 
        aria-label="Menu" :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen">
      </button>
      <span>{{ article.siteLabels.headerTitle }}</span>
      <span>{{ article.siteLabels.headerSubtitle }}</span>
      <span>{{ article.siteLabels.headerPeriod }}</span>
    </div>
    <div v-if="article.breadcrumbs?.length" id="lokalizacja">
      <p v-if="article.siteLabels.sitemapLabel" class="sitemap">
        <a href="/sitemap.html">{{ article.siteLabels.sitemapLabel }}</a>
      </p>
      <nav :aria-label="article.siteLabels.breadcrumbsAriaLabel">
        {{ article.siteLabels.breadcrumbsLabel }}
        <template v-for="(crumb, index) in article.breadcrumbs" :key="index">
          <span v-if="index"> &gt;&gt; </span>
          <a v-if="crumb.href" :href="crumb.href">{{ crumb.label }}</a>
          <span v-else :aria-current="index === article.breadcrumbs.length - 1 ? 'page' : undefined">
            {{ crumb.label }}
          </span>
        </template>
      </nav>
    </div>
    <div id="TRESC">
      <template v-if="article.watermark && article.watermarkBody">
        <div v-html="article.watermarkBody.before"></div>
        <ArticleWatermark :watermark="article.watermark" />
        <div v-html="article.watermarkBody.after"></div>
      </template>
      <div v-else v-html="article.articleBody.before"></div>
      <div v-if="article.siteLabels.backToTopLabel" class="gora_strony">
        <a href="#NAGLOWEK">{{ article.siteLabels.backToTopLabel }}</a>
      </div>
      <ArticleWatermark v-if="article.footerWatermark" :watermark="article.footerWatermark" variant="footer" />
      <div 
        v-if="article.articleBody.after" 
        v-html="article.articleBody.after">
      </div>
      <ArticleFooter :dates="article.dates" :sources="article.sources"
        :illustration-sources="article.illustrationSources"
        :sources-heading="article.siteLabels.sourcesHeading"
        :illustrations-heading="article.siteLabels.illustrationsHeading" />
    </div>
    <div id="MENU" :class="{ 'menu-open': menuOpen }">
      <LegacyMenu :items="data.menu" />
    </div>
    <div id="STOPKA"><br>
      <p v-if="article.siteLabels.contactLabel" class="linki_dol_strony">
        <a href="/inne_podstrony/kontakt.html">{{ article.siteLabels.contactLabel }}</a>
      </p>
    </div>
  </div>
</template>
