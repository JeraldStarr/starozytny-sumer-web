
export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev) {
    return
  }

  nitroApp.hooks.hook('request', (event) => {
    if (event.method !== 'GET' && event.method !== 'HEAD') {
      return
    }

    const url = getRequestURL(event)
    const path = url.pathname

    const isCacheablePage =
      path === '/' ||
      path === '/index.html' ||
      path.startsWith('/podstrony/') ||
      path.startsWith('/inne_podstrony/')

    if (isCacheablePage && url.search) {
      event.node.req.originalUrl = path
    }
  })
})
