export function splitArticleAtIntro(html: string) {
  const lead = html.match(/<p\b[^>]*\bclass=["'][^"']*\bwstep\b[^"']*["'][^>]*>[\s\S]*?<\/p>/i)
  const heading = lead ? null : html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>(?:\s*<hr\b[^>]*>)?/i)
  const marker = lead || heading
  const offset = marker ? marker.index! + marker[0].length : 0
  return { before: html.slice(0, offset), after: html.slice(offset) }
}

export function splitArticleAtBackToTop(html: string) {
  const links = [...html.matchAll(/<(div|p)\b[^>]*\bclass=["'][^"']*\bgora_strony\b[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi)]
  const marker = links.at(-1)
  const offset = marker ? marker.index! + marker[0].length : html.length
  return { before: html.slice(0, offset), after: html.slice(offset) }
}
