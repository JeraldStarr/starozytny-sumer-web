<script lang="ts">
import { defineComponent, h, type PropType, type VNode } from 'vue'
import type { ArticleMarkupNode } from '../../shared/types/article-markup'

function renderNode(node: ArticleMarkupNode): string | VNode {
  if (typeof node === 'string') return node
  return h(node.tag, node.attributes, node.children.map(renderNode))
}

export default defineComponent({
  props: {
    nodes: { type: Array as PropType<ArticleMarkupNode[]>, required: true }
  },
  setup(props) {
    return () => h('div', props.nodes.map(renderNode))
  }
})
</script>
