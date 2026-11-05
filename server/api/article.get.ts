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
      body: { query: `query Article($path: String!) { articles(filters: { path: { eq: $path } }, status: PUBLISHED) { title path description bodyHtml breadcrumbsHtml } }`, variables: { path } }
    })
  } catch { throw createError({ statusCode: 503, statusMessage: 'CMS unavailable' }) }
  if (result.errors) { console.error('Strapi GraphQL request failed'); throw createError({ statusCode: 502, statusMessage: 'CMS query failed' }) }
  const article = result.data?.articles?.[0]
  if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  const clean = (html: string) => sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img','figure','figcaption','time']),
    allowedAttributes: { '*': ['id','class','title'], a: ['href','target','rel'], img: ['src','alt','width','height','loading'], time: ['datetime'] }
  })
  return { ...article, bodyHtml: clean(article.bodyHtml || ''), breadcrumbsHtml: clean(article.breadcrumbsHtml || '') }
})
