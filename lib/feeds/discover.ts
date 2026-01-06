import { fetchAndParseFeed, type FeedFormat } from "./fetcher"

export interface DiscoveredFeed {
  url: string
  format: FeedFormat
  title: string
  description?: string
  siteUrl?: string
  faviconUrl?: string
}

export async function discoverFeedFromUrl(url: string): Promise<DiscoveredFeed> {
  const parsed = await fetchAndParseFeed(url)

  const faviconUrl = await extractFaviconUrl(parsed.siteUrl ?? url)

  return {
    url,
    format: parsed.format,
    title: parsed.title,
    description: parsed.description,
    siteUrl: parsed.siteUrl,
    faviconUrl,
  }
}

async function extractFaviconUrl(siteUrl: string): Promise<string | undefined> {
  try {
    const urlObj = new URL(siteUrl)
    const baseUrl = `${urlObj.protocol}//${urlObj.host}`

    const faviconPaths = [
      "/favicon.ico",
      "/favicon.png",
      "/apple-touch-icon.png",
      "/apple-touch-icon-precomposed.png",
    ]

    for (const path of faviconPaths) {
      try {
        const faviconUrl = `${baseUrl}${path}`
        const response = await fetch(faviconUrl, {
          method: "HEAD",
          headers: {
            "User-Agent": "Satiety/1.0 (RSS Reader)",
          },
        })
        if (response.ok) {
          return faviconUrl
        }
      } catch {
        continue
      }
    }

    try {
      const htmlResponse = await fetch(baseUrl, {
        headers: {
          "User-Agent": "Satiety/1.0 (RSS Reader)",
        },
      })

      if (htmlResponse.ok) {
        const html = await htmlResponse.text()
        const iconMatch = html.match(/<link[^>]*rel=["'](?:icon|shortcut icon|apple-touch-icon)["'][^>]*href=["']([^"']+)["']/i)
          ?? html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["'](?:icon|shortcut icon|apple-touch-icon)["']/i)

        if (iconMatch) {
          const iconHref = iconMatch[1]
          if (iconHref.startsWith("http")) {
            return iconHref
          } else if (iconHref.startsWith("//")) {
            return `${urlObj.protocol}${iconHref}`
          } else if (iconHref.startsWith("/")) {
            return `${baseUrl}${iconHref}`
          } else {
            return `${baseUrl}/${iconHref}`
          }
        }
      }
    } catch {
    }

    return `${baseUrl}/favicon.ico`
  } catch {
    return undefined
  }
}

export function isFeedUrl(url: string): boolean {
  const feedExtensions = [".rss", ".xml", ".atom", ".json"]
  const feedPaths = ["/feed", "/rss", "/atom", "/feeds"]

  const lowerUrl = url.toLowerCase()

  for (const ext of feedExtensions) {
    if (lowerUrl.endsWith(ext)) {
      return true
    }
  }

  for (const path of feedPaths) {
    if (lowerUrl.includes(path)) {
      return true
    }
  }

  return false
}
