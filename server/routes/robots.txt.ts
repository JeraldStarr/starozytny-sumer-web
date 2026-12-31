
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)

  setResponseHeader(
    event,
    'Content-Type',
    'text/plain; charset=utf-8'
  )

  setResponseHeader(
    event,
    'Cache-Control',
    'no-store'
  )

if (String(config.allowIndexing) !== 'true') {
    return [
      'User-agent: *',
      'Disallow: /'
    ].join('\n')
  }

  return [
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: https://starozytnysumer.pl/sitemap.xml'
  ].join('\n')
})

