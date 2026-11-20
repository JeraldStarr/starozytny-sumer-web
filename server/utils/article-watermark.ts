export function splitArticleAtIntro(html: string) {
  const lead = html.match(/<p\b[^>]*\bclass=["'][^"']*\bwstep\b[^"']*["'][^>]*>[\s\S]*?<\/p>/i)
  const heading = lead ? null : html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>(?:\s*<hr\b[^>]*>)?/i)
  const marker = lead || heading
  const offset = marker ? marker.index! + marker[0].length : 0
  return { before: html.slice(0, offset), after: html.slice(offset) }
}

export function splitArticleAtBackToTop(html: string) {
  const legacyLink = /<(div|p)\b[^>]*\bclass=["'](?:[^"']*\s)?gora_strony(?:\s[^"']*)?["'][^>]*>[\s\S]*?<\/\1>/gi
  const marker = Array.from(html.matchAll(legacyLink)).at(-1)
  if (!marker) return { before: html, after: '' }

  return {
    before: html.slice(0, marker.index).replace(legacyLink, ''),
    after: html.slice(marker.index! + marker[0].length)
  }
}
