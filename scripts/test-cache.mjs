
import assert from 'node:assert/strict'

const nuxtUrl = process.env.NUXT_URL || 'http://127.0.0.1:3000'
const strapiUrl = process.env.MOCK_STRAPI_URL || 'http://127.0.0.1:1337'

const urPath =
  '/podstrony/podstrony_poziom_1_miasta/ur.html'

async function getStats() {
  const response = await fetch(`${strapiUrl}/stats`)
  assert.equal(response.status, 200)
  return response.json()
}

async function request(path, expectedStatus = 200) {
  const response = await fetch(`${nuxtUrl}${path}`)

  assert.equal(
    response.status,
    expectedStatus,
    `Unexpected HTTP status for ${path}`
  )

  return {
    body: await response.text(),
    cacheControl: response.headers.get('cache-control')
  }
}

// Test 1: Cold cache, first request with query parameter
const initialStats = await getStats()
const homepage = await request('/?utm_source=google')
const warmStats = await getStats()

assert.ok(homepage.body.includes('Cache test homepage'))
assert.ok(homepage.cacheControl?.includes('s-maxage=43200'))

assert.equal(
  warmStats.articleRequests,
  initialStats.articleRequests + 1
)

console.log('PASS: Cold cache and TTL')

// Test 2: Warm cache and URL normalization
for (const path of [
  '/',
  '/?utm_source=facebook',
  '/?test=123',
  '/?test=456'
]) {
  const result = await request(path)
  assert.equal(result.body, homepage.body)
}

assert.deepEqual(await getStats(), warmStats)

console.log('PASS: HTML cache and URL normalization')

// Test 3: Article cache
const article = await request(urPath)
assert.ok(article.body.includes('Cache test Ur'))

const articleStats = await getStats()

const cachedArticle = await request(`${urPath}?test=123`)

assert.equal(cachedArticle.body, article.body)
assert.deepEqual(await getStats(), articleStats)

console.log('PASS: Article cache')

// Test 4: HTTP 404 responses must not be reused
const missingPath = '/podstrony/nonexistent.html'
const before404 = await getStats()

await request(missingPath, 404)
await request(missingPath, 404)

const after404 = await getStats()

assert.equal(
  after404.articleRequests,
  before404.articleRequests + 2
)

console.log('PASS: HTTP 404 is not reused from cache')

// Test 5: BFF API must not be cached
const beforeApi = await getStats()

await request('/api/article?path=%2F')
await request('/api/article?path=%2F')

const afterApi = await getStats()

assert.equal(
  afterApi.articleRequests,
  beforeApi.articleRequests + 2
)

console.log('PASS: BFF API cache disabled')

// Test 6: Healthcheck
const health = await request('/api/health')

assert.equal(JSON.parse(health.body).status, 'ok')

console.log('PASS: Healthcheck')

console.log('\nAll cache regression tests passed.')

