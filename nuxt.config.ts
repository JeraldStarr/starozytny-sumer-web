
const isProduction = process.env.NODE_ENV === 'production'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-05',

  devtools: {
    enabled: false
  },

runtimeConfig: {
  strapiUrl: 'http://127.0.0.1:1337',
  strapiToken: '',
  strapiMediaUrl: 'http://localhost:1337',
  allowIndexing: false
},

  routeRules: isProduction
    ? {
        '/': {
          swr: 43200
        },
        '/index.html': {
          swr: 43200
        },
        '/podstrony/**': {
          swr: 43200
        },
        '/sitemap.xml': {
          swr: 43200
        },
        '/api/**': {
          cache: false
        }
      }
    : {},

  nitro: {
    storage: isProduction
      ? {
          cache: {
            driver: 'lru-cache',
            max: 1000,
            maxSize: 128 * 1024 * 1024
          }
        }
      : {}
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'pl'
      },
      link: [
        {
          rel: 'stylesheet',
          href: '/css/style.css'
        },
        {
          rel: 'icon',
          href: '/starozytny_sumer.ico'
        }
      ]
    }
  }
})
