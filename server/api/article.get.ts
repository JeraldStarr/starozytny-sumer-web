import sanitizeHtml from 'sanitize-html'
import { normalizeSidebar } from '../utils/sidebar'
import { normalizeMenu } from '../utils/main-menu'
import { toArticleMarkup } from '../utils/article-markup'
import { populateArticleToc } from '../utils/article-toc'
import { splitArticleAtIntro, splitArticleAtBackToTop } from '../utils/article-watermark'
export default defineEventHandler(async (event) => {
  const path = getQuery(event).path
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500) throw createError({ statusCode: 400 })
  const config = useRuntimeConfig(event)
  const graphqlUrl = `${config.strapiUrl.replace(/\/$/, '')}/graphql`
  const headers = config.strapiToken ? { Authorization: `Bearer ${config.strapiToken}` } : {}
  const sidebarRequest = $fetch<{ data?: { sidebar?: Parameters<typeof normalizeSidebar>[0] } }>(graphqlUrl, {
    method: 'POST', timeout: 10000, headers,
    body: { query: `query Sidebar {
        sidebar {
          watermark { ...SidebarWatermarkFields }
          news { ...SidebarEntryFields }
          recentlyUpdated { ...SidebarEntryFields }
          mostVisited { ...SidebarEntryFields }
        }
      }
      fragment SidebarWatermarkFields on SidebarWatermark {
        image { url alternativeText }
        imageAlt
      }
      fragment SidebarEntryFields on SidebarEntry {
        title url date excerpt
        image { url alternativeText }
        imageAlt
      }` }
  }).catch(() => null)

  let result: any
  try {
    result = await $fetch(graphqlUrl, {
      method: 'POST', timeout: 10000, headers,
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
        linkTooltips { identifier name topText bottomText alt image { url alternativeText } }
        siteLabels { backToTopLabel headerTitle headerSubtitle headerPeriod sitemapLabel breadcrumbsLabel breadcrumbsAriaLabel contactLabel sourcesHeading illustrationsHeading illustrationImageTitle } articles(filters: { path: { eq: $path } }, status: PUBLISHED) { title path description bodyHtml breadcrumbs { label href } dates { firstPublishedLabel firstPublished contentUpdatedLabel contentUpdated } sources illustrationSources watermark { alt image { url alternativeText } } footerWatermark { alt image { url alternativeText } } } }
`, variables: { path } }
    })
  } catch (error) {
    const failure = error as { response?: { status: number }; cause?: { code?: string } }
    const upstreamStatus = failure.response?.status
    console.error('Strapi article request failed', upstreamStatus ?? failure.cause?.code ?? 'connection error')
    throw createError({ statusCode: upstreamStatus ? 502 : 503 })
  }
  if (result.errors?.some((error: { path?: string[] }) => !['siteLabels', 'mainMenu'].includes(error.path?.[0] ?? ''))) { console.error('Strapi GraphQL request failed'); throw createError({ statusCode: 502, statusMessage: 'CMS query failed' }) }
  const article = result.data?.articles?.[0]
  if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  const siteLabels = result.data?.siteLabels ?? {}
  const illustrationImageTitle = siteLabels.illustrationImageTitle?.trim()
  const mediaUrl = (value: string) => value?.startsWith('/uploads/') ? `${config.strapiMediaUrl.replace(/\/$/, '')}${value}` : value
  const linkTooltips = (result.data?.linkTooltips ?? []).map((item: {
    identifier: string, name: string, topText?: string, bottomText?: string, alt?: string,
    image?: { url: string, alternativeText?: string }
  }) => ({
    identifier: item.identifier, name: item.name, topText: item.topText, bottomText: item.bottomText,
    alt: item.alt ?? item.image?.alternativeText ?? '',
    src: /^(?:\/uploads\/|https?:\/\/)/i.test(item.image?.url ?? '') ? mediaUrl(item.image?.url ?? '') : null
  }))
  const clean = (html: string) => sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img','figure','figcaption','time','details','summary']),
    allowedAttributes: { details: ['open'], th: ['colspan', 'rowspan', 'scope'], td: ['colspan', 'rowspan'], '*': ['id','class','title'], a: ['href','target','rel','data-tooltip'], div: ['data-toc-labels','data-toc-position'], img: ['src','alt','width','height','loading','srcset','sizes'], figure: ['id','class','title','style'], span: ['style'], time: ['datetime'] },
    allowedStyles: {
      figure: { width: [/^\d+(?:\.\d+)?(?:%|px)$/] },
      span: { 'font-size': [/^\d+(?:\.\d+)?px$/] }
    },
    transformTags: {
      // The CMS keeps details open for editing. Only an explicit preference opens them for readers.
      details: (tagName, { open, 'data-default-open': expanded, ...attribs }) => ({
        tagName, attribs: expanded === 'true' ? { ...attribs, open: 'open' } : attribs
      }),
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
    linkTooltips,
    watermark,
    watermarkBody: watermarkMarkup,
    footerWatermark,
    articleBody: bodyMarkup,
    breadcrumbs,
    siteLabels,
    sidebar: normalizeSidebar((await sidebarRequest)?.data?.sidebar, mediaUrl),
    menu: normalizeMenu(result.data?.mainMenu),
    sources: toArticleMarkup(clean(sources || '')),
    illustrationSources: toArticleMarkup(clean(illustrationSources || ''))
  }
})
