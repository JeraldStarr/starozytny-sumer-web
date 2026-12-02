type MenuItem = { name: string, url: string, children: MenuItem[] }

function isMenuUrl(value: unknown): value is string {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f\\]/.test(value)) return false
  if (/^\/(?!\/)/.test(value)) return true
  return /^https?:\/\//i.test(value) && URL.canParse(value)
}

export function normalizeMenu(value: unknown): MenuItem[] {
  if (!Array.isArray(value)) return []

  return value.flatMap(item => {
    if (typeof item?.name !== 'string' || !item.name.trim() || !isMenuUrl(item.url)) return []
    return { name: item.name, url: item.url, children: normalizeMenu(item.children) }
  })
}
