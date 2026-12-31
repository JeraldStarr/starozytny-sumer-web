
import { createServer } from 'node:http'

const port = Number(process.env.PORT || 1337)

let articleRequests = 0
let sidebarRequests = 0

const articles = new Map([
  ['/', 'Cache test homepage'],
  [
    '/podstrony/podstrony_poziom_1_miasta/ur.html',
    'Cache test Ur'
  ]
])

function json(res, data, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json'
  })
  res.end(JSON.stringify(data))
}

const server = createServer(async (req, res) => {
  if (req.url === '/_health') {
    res.writeHead(204)
    return res.end()
  }

  if (req.url === '/stats') {
    return json(res, {
      articleRequests,
      sidebarRequests
    })
  }

  if (req.method !== 'POST' || req.url !== '/graphql') {
    return json(res, { error: 'Not found' }, 404)
  }

  try {
    let body = ''

    for await (const chunk of req) {
      body += chunk
    }

    const { query, variables } = JSON.parse(body)

    if (query.includes('query Sidebar')) {
      sidebarRequests++

      return json(res, {
        data: {
          sidebar: {
            watermark: null,
            news: [],
            recentlyUpdated: [],
            mostVisited: []
          }
        }
      })
    }

    if (query.includes('query Article')) {
      articleRequests++

      const path = variables?.path
      const title = articles.get(path)

      return json(res, {
        data: {
          mainMenu: [],
          linkTooltips: [],
          siteLabels: {
            headerTitle: 'Starożytny Sumer'
          },
          articles: title
            ? [{
                title,
                path,
                description: title,
                bodyHtml: `<p>${title}</p>`,
                breadcrumbs: [],
                dates: null,
                sources: '',
                illustrationSources: '',
                watermark: null,
                footerWatermark: null
              }]
            : []
        }
      })
    }

    return json(res, {
      errors: [{ message: 'Unknown GraphQL query' }]
    })
  } catch {
    return json(res, {
      error: 'Invalid request'
    }, 400)
  }
})

server.listen(port, '0.0.0.0', () => {
  console.log(`Mock Strapi listening on port ${port}`)
})

