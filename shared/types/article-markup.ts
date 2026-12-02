export type ArticleMarkupNode = string | {
  tag: string
  attributes: Record<string, string>
  children: ArticleMarkupNode[]
}
