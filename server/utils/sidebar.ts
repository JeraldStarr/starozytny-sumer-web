type SidebarImage = { url: string; alternativeText?: string }
type SidebarMedia = {
  image?: SidebarImage | null
  imageAlt?: string | null
}
type SidebarEntry = SidebarMedia & {
  title: string
  url: string
  date?: string | null
  excerpt?: string | null
}
type Sidebar = {
  watermark?: SidebarMedia | null
  news?: SidebarEntry[] | null
  recentlyUpdated?: SidebarEntry[] | null
  mostVisited?: SidebarEntry[] | null
}

function safeUrl(value?: string | null) {
  const url = value?.trim()
  return url && !/[\\\x00-\x1f\x7f]/.test(url) && /^(?:\/(?!\/)|https?:\/\/[^/])/i.test(url) ? url : null
}

export function normalizeSidebar(sidebar: Sidebar | null | undefined, mediaUrl: (url: string) => string) {
  if (!sidebar) return null

  const image = (media?: SidebarMedia | null) => {
    const src = safeUrl(media?.image?.url)
    return src ? { src: mediaUrl(src), alt: media?.imageAlt ?? media?.image?.alternativeText ?? '' } : null
  }
  const entries = (items?: SidebarEntry[] | null) => (items ?? []).flatMap((item) => {
    const href = safeUrl(item.url)
    if (!href) return []
    const url = href.startsWith('/podstrony/') && !href.includes('#') ? href + '#lokalizacja' : href
    return [{ title: item.title, url, date: item.date, excerpt: item.excerpt, image: image(item) }]
  })

  return {
    watermark: image(sidebar.watermark),
    news: entries(sidebar.news),
    recentlyUpdated: entries(sidebar.recentlyUpdated),
    mostVisited: entries(sidebar.mostVisited)
  }
}
