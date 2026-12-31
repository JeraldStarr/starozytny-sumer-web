export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)
  try {
    const result = await $fetch<{ data?: { siteLabels?: { showAnalyticsConsent?: boolean } } }>(
      config.strapiUrl.replace(/\/$/, '') + '/graphql', {
        method: 'POST',
        headers: config.strapiToken ? { Authorization: 'Bearer ' + config.strapiToken } : {},
        body: { query: 'query AnalyticsSettings { siteLabels { showAnalyticsConsent } }' },
        timeout: 3000
      })
    return { showPanel: result.data?.siteLabels?.showAnalyticsConsent !== false }
  } catch {
    return { showPanel: true }
  }
})
