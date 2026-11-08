import sanitizeHtml from 'sanitize-html'
export default defineEventHandler(async (event) => {
  const path = getQuery(event).path
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500) throw createError({ statusCode: 400 })
  const config = useRuntimeConfig(event)
  let result: any
  try {
    result = await $fetch(`${config.strapiUrl}/graphql`, {
      method: 'POST', timeout: 10000,
      headers: config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : {},
      body: { query: `query Article($path: String!) { articles(filters: { path: { eq: $path } }, status: PUBLISHED) { title path description bodyHtml breadcrumbsHtml breadcrumbs { label href } } }`, variables: { path } }
    })
  } catch { throw createError({ statusCode: 503, statusMessage: 'CMS unavailable' }) }
  if (result.errors) { console.error('Strapi GraphQL request failed'); throw createError({ statusCode: 502, statusMessage: 'CMS query failed' }) }
  const article = result.data?.articles?.[0]
  if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  const mediaUrl = (value: string) => value?.startsWith('/uploads/') ? `${config.strapiMediaUrl.replace(/\/$/, '')}${value}` : value
  const clean = (html: string) => sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img','figure','figcaption','time']),
    allowedAttributes: { '*': ['id','class','title'], a: ['href','target','rel'], img: ['src','alt','width','height','loading','srcset','sizes'], figure: ['id','class','title','style'], time: ['datetime'] },
    allowedStyles: { figure: { width: [/^\d+(?:\.\d+)?(?:%|px)$/] } },
    transformTags: {
      img: (tagName, attribs) => ({ tagName, attribs: {
        ...attribs,
        ...(attribs.src ? { src: mediaUrl(attribs.src) } : {}),
        ...(attribs.srcset ? { srcset: attribs.srcset.split(',').map(part => part.trim().split(/\s+/).map((value, index) => index === 0 ? mediaUrl(value) : value).join(' ')).join(', ') } : {})
      } }),
      a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, ...(attribs.href ? { href: mediaUrl(attribs.href) } : {}) } })
    }
  })
  const breadcrumbs = (article.breadcrumbs || []).map((item: any) => ({
    label: String(item.label || ''),
    href: typeof item.href === 'string' && /^\/(?!\/)/.test(item.href) ? item.href : null
  }))
  return { ...article, breadcrumbs, bodyHtml: clean(article.bodyHtml || ''), breadcrumbsHtml: clean(article.breadcrumbsHtml || '') }
})
