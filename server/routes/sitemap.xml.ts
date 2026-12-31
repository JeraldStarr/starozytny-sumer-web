
interface SitemapArticle {
  path: string
  dates?: {
    firstPublished?: string
    contentUpdated?: string
  }
}

interface SitemapResponse {
  data?: {
    articles: SitemapArticle[]
  }
  errors?: unknown[]
}

const SITE_URL = 'https://starozytnysumer.pl'
const PAGE_SIZE = 100
const MAX_PAGES = 500

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  const graphqlUrl =
    `${config.strapiUrl.replace(/\/$/, '')}/graphql`

  const headers = config.strapiToken
    ? { Authorization: `Bearer ${config.strapiToken}` }
    : {}

  const articles: SitemapArticle[] = []

  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const result = await $fetch<SitemapResponse>(graphqlUrl, {
        method: 'POST',
        timeout: 10000,
        headers,
        body: {
          query: `
            query Sitemap($page: Int!, $pageSize: Int!) {
              articles(
                status: PUBLISHED
                pagination: {
                  page: $page
                  pageSize: $pageSize
                }
                sort: ["path:asc"]
              ) {
                path
                dates {
                  firstPublished
                  contentUpdated
                }
              }
            }
          `,
          variables: {
            page,
            pageSize: PAGE_SIZE
          }
        }
      })

      if (
        result.errors?.length ||
        !Array.isArray(result.data?.articles)
      ) {
        throw new Error('Invalid CMS response')
      }

      const batch = result.data.articles

      articles.push(...batch)

      if (batch.length < PAGE_SIZE) {
        break
      }

      if (page === MAX_PAGES) {
        throw new Error('Sitemap pagination limit exceeded')
      }
    }
  } catch (error) {
    console.error(
      'Sitemap generation failed:',
      error instanceof Error ? error.message : 'Unknown error'
    )

    throw createError({
      statusCode: 503,
      statusMessage: 'Sitemap temporarily unavailable'
    })
  }

  const entries = new Map<string, string>()

  for (const article of articles) {
    if (
      typeof article.path !== 'string' ||
      !/^\/(?!\/)/.test(article.path) ||
      /[\\?#]/.test(article.path)
    ) {
      continue
    }

    const path = article.path === '/index.html'
      ? '/'
      : article.path

    const url = new URL(path, SITE_URL)

    if (url.origin !== SITE_URL) {
      continue
    }

    const date =
      article.dates?.contentUpdated ||
      article.dates?.firstPublished

    const lastmod = date &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date))
      ? `<lastmod>${date}</lastmod>`
      : ''

    entries.set(
      url.href,
      `<url><loc>${escapeXml(url.href)}</loc>${lastmod}</url>`
    )
  }

  setResponseHeader(
    event,
    'Content-Type',
    'application/xml; charset=utf-8'
  )

  setResponseHeader(
    event,
    'Cache-Control',
    'public, max-age=300'
  )

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.values(),
    '</urlset>'
  ].join('\n')
})

