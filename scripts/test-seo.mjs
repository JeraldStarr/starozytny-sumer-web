
import assert from 'node:assert/strict'

const nuxtUrl =
  process.env.NUXT_URL || 'http://127.0.0.1:3000'

const strapiUrl =
  process.env.MOCK_STRAPI_URL || 'http://127.0.0.1:1337'

const siteUrl = 'https://starozytnysumer.pl'
const mode = process.argv[2] || 'default'

async function request(path, expectedStatus = 200) {
  const response = await fetch(`${nuxtUrl}${path}`)

  assert.equal(
    response.status,
    expectedStatus,
    `Unexpected HTTP status for ${path}`
  )

  return {
    body: await response.text(),
    contentType: response.headers.get('content-type'),
    cacheControl: response.headers.get('cache-control')
  }
}

async function getStats() {
  const response = await fetch(`${strapiUrl}/stats`)
  assert.equal(response.status, 200)
  return response.json()
}

async function testRobots(allowIndexing) {
  const robots = await request('/robots.txt')

  assert.ok(
    robots.contentType?.includes('text/plain')
  )

  assert.equal(robots.cacheControl, 'no-store')

  const expected = allowIndexing
    ? [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${siteUrl}/sitemap.xml`
      ].join('\n')
    : [
        'User-agent: *',
        'Disallow: /'
      ].join('\n')

  assert.equal(robots.body.trim(), expected)

  console.log(
    `PASS: Robots.txt - indexing ${allowIndexing ? 'enabled' : 'disabled'}`
  )
}

if (mode === 'indexing-enabled') {
  await testRobots(true)
} else if (mode === 'cms-unavailable') {
  await request('/sitemap.xml', 503)

  console.log('PASS: Sitemap returns 503 when CMS is unavailable')
} else if (mode === 'default') {
  // Test 1: Sitemap response and XML structure
  const before = await getStats()
  const sitemap = await request('/sitemap.xml')

  assert.ok(
    sitemap.contentType?.includes('application/xml')
  )

  assert.ok(
    sitemap.body.startsWith(
      '<?xml version="1.0" encoding="UTF-8"?>'
    )
  )

  assert.ok(
    sitemap.body.includes(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    )
  )

  assert.ok(sitemap.body.endsWith('</urlset>'))

  console.log('PASS: Sitemap response and XML structure')

  // Test 2: Pagination
  const after = await getStats()

  assert.equal(
    after.sitemapRequests,
    before.sitemapRequests + 2
  )

  console.log('PASS: GraphQL pagination')

  // Test 3: URLs and duplicates
  const urls = Array.from(
    sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g),
    match => match[1]
  )

  assert.equal(urls.length, 109)
  assert.equal(new Set(urls).size, urls.length)

  assert.ok(
    urls.every(url => url.startsWith(`${siteUrl}/`))
  )

  for (let index = 1; index <= 108; index++) {
    assert.ok(
      urls.includes(
        `${siteUrl}/podstrony/test-${index}.html`
      )
    )
  }

  console.log('PASS: Sitemap URLs and deduplication')

  // Test 4: Canonical homepage
  assert.ok(urls.includes(`${siteUrl}/`))
  assert.ok(!urls.includes(`${siteUrl}/index.html`))

  console.log('PASS: Homepage URL normalization')

  // Test 5: Historical dates
  assert.ok(
    sitemap.body.includes(
      `<url><loc>${siteUrl}/</loc><lastmod>2019-05-28</lastmod></url>`
    )
  )

  assert.ok(
    sitemap.body.includes(
      `<url><loc>${siteUrl}/podstrony/test-108.html</loc><lastmod>2026-12-01</lastmod></url>`
    )
  )

  console.log('PASS: Sitemap lastmod dates')

  // Test 6: Nitro cache
  assert.ok(
    sitemap.cacheControl?.includes('s-maxage=43200')
  )

  const cached = await request('/sitemap.xml')

  assert.equal(cached.body, sitemap.body)
  assert.deepEqual(await getStats(), after)

  console.log('PASS: Sitemap cache')

  // Test 7: Default indexing protection
  await testRobots(false)
} else {
  throw new Error(`Unknown test mode: ${mode}`)
}

console.log('\nAll SEO regression tests passed.')
