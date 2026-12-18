<script setup lang="ts">
type Tooltip = {
  identifier: string
  name: string
  topText?: string | null
  bottomText?: string | null
  src?: string | null
  alt: string
}

const props = defineProps<{ items: Tooltip[] }>()
const active = ref<Tooltip>()
const panel = ref<HTMLElement>()
const visible = ref(false)
const left = ref(0)
const top = ref(0)
let anchor: HTMLAnchorElement | null = null
let title: string | null = null
let description: string | null = null
let observer: ResizeObserver | undefined
let timer: ReturnType<typeof setTimeout> | undefined

function position() {
  if (!anchor || !panel.value) return
  const rect = anchor.getBoundingClientRect()
  const { width, height } = panel.value.getBoundingClientRect()
  const gap = 10
  const maxX = document.documentElement.clientWidth - width - gap
  const maxY = window.innerHeight - height - gap
  left.value = Math.max(gap, Math.min(rect.left, maxX))
  const above = rect.top - height - gap
  top.value = above >= gap ? above : Math.max(gap, Math.min(rect.bottom + gap, maxY))
}

function hide() {
  clearTimeout(timer)
  visible.value = false
  if (!anchor) return
  if (title !== null) anchor.setAttribute('title', title)
  if (description !== null) anchor.setAttribute('aria-describedby', description)
  else anchor.removeAttribute('aria-describedby')
  anchor = null
}

async function show(event: Event) {
  const link = event.target instanceof Element
    ? event.target.closest<HTMLAnchorElement>('#TRESC a.wyzwalacz[data-tooltip]') : null
  if (!link || (event instanceof PointerEvent && event.pointerType === 'touch')) return
  clearTimeout(timer)
  if (link === anchor) return
  hide()
  const item = props.items.find(option => '#' + option.identifier === link.dataset.tooltip)
  if (!item) return
  anchor = link
  title = link.getAttribute('title')
  description = link.getAttribute('aria-describedby')
  link.removeAttribute('title')
  link.setAttribute('aria-describedby', [description, 'link-tip-' + item.identifier].filter(Boolean).join(' '))
  active.value = item
  await nextTick()
  if (anchor !== link) return
  position()
  visible.value = true
}

function leave(event: Event) {
  if (!anchor || !(event.target instanceof Node) || !anchor.contains(event.target)) return
  if (event instanceof MouseEvent && event.relatedTarget instanceof Node && anchor.contains(event.relatedTarget)) return
  scheduleHide()
}
function cancelHide() { clearTimeout(timer) }
function scheduleHide() {
  clearTimeout(timer)
  timer = setTimeout(hide, 120)
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') hide()
}

onMounted(() => {
  document.addEventListener('pointerover', show)
  document.addEventListener('pointerout', leave)
  document.addEventListener('focusin', show)
  document.addEventListener('focusout', leave)
  document.addEventListener('keydown', onKey)
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position, true)
  observer = new ResizeObserver(position)
  if (panel.value) observer.observe(panel.value)
})
onBeforeUnmount(() => {
  hide()
  observer?.disconnect()
  document.removeEventListener('pointerover', show)
  document.removeEventListener('pointerout', leave)
  document.removeEventListener('focusin', show)
  document.removeEventListener('focusout', leave)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', position)
  window.removeEventListener('scroll', position, true)
})
</script>
<template>
  <Teleport to="body">
    <div ref="panel" role="tooltip" class="link-tooltip" :class="{ 'is-visible': visible }"
      :id="active && 'link-tip-' + active.identifier" :aria-hidden="!visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      @pointerenter="cancelHide" @pointerleave="scheduleHide">
      <template v-if="active">
        <div>
          <span>{{ active.topText }}</span>
          <strong>{{ active.name }}</strong>
          <span>{{ active.bottomText }}</span>
        </div>
        <img v-if="active.src" :src="active.src" :alt="active.alt">
      </template>
    </div>
  </Teleport>
</template>
