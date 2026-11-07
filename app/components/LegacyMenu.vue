<script setup>
defineProps({ items: Array, level: { type: Number, default: 0 } })
const expanded = ref({})
const menuId = useId()
</script>

<template>
  <ul :class="level === 0 ? 'nav' : 'podmenu'">
    <li v-for="(item, index) in items" :key="item.url" :class="{ 'submenu-expanded': expanded[item.url] }">
      <a :href="item.url">
        {{ item.name }}
        <span v-if="item.extandContent?.length" class="menuArrow" aria-hidden="true">&gt;</span>
      </a>
      <button
        v-if="item.extandContent?.length"
        type="button"
        class="menu-toggle"
        :aria-label="`${expanded[item.url] ? 'Zwiń' : 'Rozwiń'} podmenu: ${item.name}`"
        :aria-expanded="!!expanded[item.url]"
        :aria-controls="`${menuId}-${index}`"
        @click="expanded[item.url] = !expanded[item.url]"
      ><span aria-hidden="true">&gt;</span></button>
      <LegacyMenu
        v-if="item.extandContent?.length"
        :id="`${menuId}-${index}`"
        :items="item.extandContent"
        :level="level + 1"
      />
    </li>
  </ul>
</template>
