<script setup>
import { data } from '../menu-data.js'
const route = useRoute()
const menuOpen = ref(false)
const { data: article, error } = await useFetch('/api/article', { query: { path: computed(() => route.path) } })
if (error.value) throw createError({ statusCode: error.value.statusCode || 503, statusMessage: error.value.statusCode === 404 ? 'Nie znaleziono artykułu' : 'Nie można pobrać artykułu z CMS' })
useSeoMeta({ title: () => article.value?.title, description: () => article.value?.description, ogTitle: () => article.value?.title, ogDescription: () => article.value?.description, ogType: 'article' })
useHead(() => ({ link: [{ rel: 'canonical', href: `https://starozytnysumer.pl${article.value?.path || route.path}` }] }))
</script>
<template>
 <div id="calosc" v-if="article">
  <div id="NAGLOWEK"><button class="hamburger" aria-label="Menu" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"></button><span>Starożytny Sumer</span><span>Strona o cywilizacji Sumerów</span><span>ok. 3750-2004 p.n.e.</span></div>
  <div id="lokalizacja" v-html="article.breadcrumbsHtml"></div>
  <div id="TRESC" v-html="article.bodyHtml"></div>
  <div id="MENU" :class="{ 'menu-open': menuOpen }"><LegacyMenu :items="data.menu" /></div>
  <div id="STOPKA"><br><p class="linki_dol_strony"><a href="/inne_podstrony/kontakt.html">kontakt</a><br><a href="/inne_podstrony/statystyka.html">statystyka wejść</a></p></div>
 </div>
</template>
<style>@media(max-width:768px){#MENU.menu-open{left:4%}#MENU ul.podmenu{position:static;margin:0;width:auto}#MENU li:focus-within>ul{display:block}}</style>
