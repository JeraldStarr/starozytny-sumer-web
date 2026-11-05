<script setup>
defineProps({ items: Array, level: { type: Number, default: 0 } })
</script>
<template><ul :class="level === 0 ? 'nav' : 'podmenu'"><li v-for="item in items" :key="item.url"><a :href="item.url">{{ item.name }}</a><LegacyMenu v-if="item.extandContent" :items="item.extandContent" :level="level + 1" /></li></ul></template>
