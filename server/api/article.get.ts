import sanitizeHtml from 'sanitize-html'
import { normalizeMenu } from '../utils/main-menu'
import { toArticleMarkup } from '../utils/article-markup'
import { populateArticleToc } from '../utils/article-toc'
import { splitArticleAtIntro, splitArticleAtBackToTop } from '../utils/article-watermark'
export default defineEventHandler(async (event) => {
  const path = getQuery(event).path
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500) throw createError({ statusCode: 400 })
  const config = useRuntimeConfig(event)
  let result: any
  try {
    result = await $fetch(`${config.strapiUrl}/graphql`, {
      method: 'POST', timeout: 10000,
      headers: config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : {},
      body: { query: `query Article($path: String!) {
        mainMenu {
          name url
          children {
            name url
            children {
              name url
              children { name url }
            }
          }
        }
        siteLabels { backToTopLabel headerTitle headerSubtitle headerPeriod sitemapLabel breadcrumbsLabel breadcrumbsAriaLabel contactLabel sourcesHeading illustrationsHeading illustrationImageTitle } articles(filters: { path: { eq: $path } }, status: PUBLISHED) { title path description bodyHtml breadcrumbs { label href } dates { firstPublishedLabel firstPublished contentUpdatedLabel contentUpdated } sources illustrationSources watermark { alt image { url alternativeText } } footerWatermark { alt image { url alternativeText } } } }`, variables: { path } }
    })
  } catch { throw createError({ statusCode: 503, statusMessage: 'CMS unavailable' }) }
  if (result.errors?.some((error: { path?: string[] }) => !['siteLabels', 'mainMenu'].includes(error.path?.[0] ?? ''))) { console.error('Strapi GraphQL request failed'); throw createError({ statusCode: 502, statusMessage: 'CMS query failed' }) }
  const article = result.data?.articles?.[0]
  if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  const siteLabels = result.data?.siteLabels ?? {}
  const illustrationImageTitle = siteLabels.illustrationImageTitle?.trim()
  const mediaUrl = (value: string) => value?.startsWith('/uploads/') ? `${config.strapiMediaUrl.replace(/\/$/, '')}${value}` : value
  const clean = (html: string) => sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img','figure','figcaption','time']),
    allowedAttributes: { '*': ['id','class','title'], a: ['href','target','rel'], div: ['data-toc-labels'], img: ['src','alt','width','height','loading','srcset','sizes'], figure: ['id','class','title','style'], time: ['datetime'] },
    allowedStyles: { figure: { width: [/^\d+(?:\.\d+)?(?:%|px)$/] } },
    transformTags: {
      img: (tagName, { title, ...attribs }) => ({ tagName, attribs: {
        ...attribs,
        ...(illustrationImageTitle ? { title: illustrationImageTitle } : {}),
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
  const normalizeWatermark = (value: any) => {
    const image = value?.image
    const rawUrl = image?.url
    const safeImageUrl = typeof rawUrl === 'string' && (/^\/(?!\/)/.test(rawUrl) || /^https?:\/\//i.test(rawUrl)) ? mediaUrl(rawUrl) : null
    return safeImageUrl ? { src: safeImageUrl, alt: value.alt ?? image.alternativeText ?? '' } : null
  }
  const watermark = normalizeWatermark(article.watermark)
  const footerWatermark = normalizeWatermark(article.footerWatermark)
  const { bodyHtml, sources, illustrationSources, ...metadata } = article
  const articleBody = splitArticleAtBackToTop(clean(bodyHtml || ''))
  const watermarkBody = watermark ? splitArticleAtIntro(articleBody.before) : null

  const watermarkMarkup = watermarkBody && {
    before: toArticleMarkup(watermarkBody.before),
    after: toArticleMarkup(watermarkBody.after)
  }
  const bodyMarkup = {
    before: watermarkMarkup ? [] : toArticleMarkup(articleBody.before),
    after: toArticleMarkup(articleBody.after)
  }
  populateArticleToc(
    watermarkMarkup?.before ?? bodyMarkup.before,
    watermarkMarkup?.after ?? [],
    bodyMarkup.after
  )

  return {
    ...metadata,
    watermark,
    watermarkBody: watermarkMarkup,
    footerWatermark,
    articleBody: bodyMarkup,
    breadcrumbs,
    siteLabels,
    menu: normalizeMenu(result.data?.mainMenu),
    sources: toArticleMarkup(clean(sources || '')),
    illustrationSources: toArticleMarkup(clean(illustrationSources || ''))
  }
})
