import { parseDocument } from 'htmlparser2'
import type { ArticleMarkupNode } from '../../shared/types/article-markup'

type ParsedNode = ReturnType<typeof parseDocument>['children'][number]

function convertNodes(nodes: ParsedNode[]): ArticleMarkupNode[] {
  const markup: ArticleMarkupNode[] = []
  for (const node of nodes) {
    if (node.type === 'text') {
      markup.push(node.data)
    } else if (node.type === 'tag') {
      const children = convertNodes(node.children)
      markup.push({
        tag: node.name,
        attributes: node.attribs,
        children: node.name === 'table' ? groupTableChildren(children) : children
      })
    }
  }
  return markup
}

function groupTableChildren(children: ArticleMarkupNode[]): ArticleMarkupNode[] {
  const grouped: ArticleMarkupNode[] = []
  let section: Exclude<ArticleMarkupNode, string> | undefined

  for (const child of children) {
    const tag = typeof child === 'string' ? undefined : child.tag
    const sectionTag = tag === 'tr' ? 'tbody' : tag === 'col' ? 'colgroup' : undefined
    if (sectionTag) {
      if (section?.tag !== sectionTag) {
        section = { tag: sectionTag, attributes: {}, children: [] }
        grouped.push(section)
      }
      section.children.push(child)
    } else if (section && typeof child === 'string' && !child.trim()) {
      section.children.push(child)
    } else {
      section = undefined
      grouped.push(child)
    }
  }
  return grouped
}

export function toArticleMarkup(sanitizedHtml: string): ArticleMarkupNode[] {
  return convertNodes(parseDocument(sanitizedHtml).children)
}
