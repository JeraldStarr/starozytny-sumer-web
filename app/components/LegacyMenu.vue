<script setup>
defineProps({ items: Array, level: { type: Number, default: 0 } })
const expanded = ref({})
const menuId = useId()
</script>

<template>
  <ul :class="level === 0 ? 'nav' : 'podmenu'">
    <li v-for="(item, index) in items" :key="index" :class="{ 'submenu-expanded': expanded[index] }">
      <a :href="item.url">
        {{ item.name }}
        <span v-if="item.children?.length" class="menuArrow" aria-hidden="true">&gt;</span>
      </a>
      <button
        v-if="item.children?.length"
        type="button"
        class="menu-toggle"
        :aria-label="`${expanded[index] ? 'Zwiń' : 'Rozwiń'} podmenu: ${item.name}`"
        :aria-expanded="!!expanded[index]"
        :aria-controls="`${menuId}-${index}`"
        @click="expanded[index] = !expanded[index]"
      ><span aria-hidden="true">&gt;</span></button>
      <LegacyMenu
        v-if="item.children?.length"
        :id="`${menuId}-${index}`"
        :items="item.children"
        :level="level + 1"
      />
    </li>
  </ul>
</template>
