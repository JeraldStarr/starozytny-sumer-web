<script setup>
defineProps({ watermark: Object, variant: { type: String, default: 'intro' } })
</script>

<template>
  <img 
    v-if="watermark?.src" 
    :class="variant === 'footer' ? 'dingir' : 'malyDingir'" 
    :src="watermark.src" 
    :alt="watermark.alt ?? ''">
</template>
