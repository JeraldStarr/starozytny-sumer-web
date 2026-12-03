import type { ArticleMarkupNode } from '../../shared/types/article-markup'

type ElementNode = Exclude<ArticleMarkupNode, string>

function* elements(nodes: ArticleMarkupNode[]): Generator<ElementNode> {
  for (const node of nodes) {
    if (typeof node === 'string') continue
    yield node
    yield* elements(node.children)
  }
}

function textContent(node: ArticleMarkupNode): string {
  return typeof node === 'string' ? node : node.children.map(textContent).join('')
}

function readLabels(value: string | undefined): Record<string, unknown> {
  try {
    const labels = JSON.parse(value || '{}')
    return labels && typeof labels === 'object' && !Array.isArray(labels) ? labels : {}
  } catch {
    return {}
  }
}

export function populateArticleToc(...parts: ArticleMarkupNode[][]) {
  const nodes = parts.flatMap(part => [...elements(part)])
  const blocks = nodes.filter(node =>
    node.tag === 'div' && node.attributes.class?.split(/\s+/).includes('article-toc')
  )
  if (!blocks.length) return

  const ids = new Set(nodes.map(node => node.attributes.id).filter(Boolean))
  const sectionAnchors = new Map<ElementNode, string>()
  for (const section of nodes) {
    if (section.tag !== 'section' || !section.attributes.id) continue
    const heading = section.children.find(
      (child): child is ElementNode => typeof child !== 'string' && child.tag === 'h2'
    )
    if (heading) sectionAnchors.set(heading, section.attributes.id)
  }

  let sequence = 0
  const occurrences = new Map<string, number>()
  const entries: { key: string, href: string, label: string }[] = []
  for (const heading of nodes) {
    if (heading.tag !== 'h2') continue
    const label = textContent(heading).replace(/\s+/g, ' ').trim()
    if (!label) continue

    let id = heading.attributes.id || sectionAnchors.get(heading)
    if (!id) {
      do {
        id = `section-${++sequence}`
      } while (ids.has(id))
      heading.attributes.id = id
      ids.add(id)
    }
    const occurrence = (occurrences.get(label) ?? 0) + 1
    occurrences.set(label, occurrence)
    entries.push({ key: JSON.stringify([label, occurrence]), href: '#' + encodeURIComponent(id), label })
  }

  for (const block of blocks) {
    if (!entries.length) continue
    const labels = readLabels(block.attributes['data-toc-labels'])
    const items: ElementNode[] = entries.map(({ key, href, label }) => {
      const override = labels[key]
      const text = typeof override === 'string' ? override.trim() || label : label
      return {
        tag: 'li',
        attributes: {},
        children: [{ tag: 'a', attributes: { href }, children: [text] }]
      }
    })
    const position = block.attributes['data-toc-position'] === 'left' ? 'plywaLewo' : 'plywaPrawo'
    block.tag = 'nav'
    block.attributes = { class: `strukturaArtykulu ${position}`, 'aria-label': 'Spis treści artykułu' }
    block.children = [
      { tag: 'span', attributes: {}, children: ['Spis treści'] },
      { tag: 'ol', attributes: {}, children: items }
    ]
  }
}
