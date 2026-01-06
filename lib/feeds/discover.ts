import { fetchAndParseFeed, type FeedFormat } from "./fetcher"
import {
  isYouTubeUrl,
  isYouTubeFeedUrl,
  resolveYouTubeChannelId,
  getYouTubeFeedUrl,
  fetchChannelAvatar,
  getYouTubeFallbackFavicon,
} from "./youtube"
import {
  isTwitchUrl,
  isTwitchRssFeedUrl,
  extractTwitchChannelName,
  getTwitchFeedUrl,
  getTwitchFallbackFavicon,
  fetchTwitchChannelInfo,
} from "./twitch"

export type FeedType = "rss" | "youtube" | "twitch"

export interface DiscoveredFeed {
  url: string
  format: FeedFormat
  title: string
  description?: string
  siteUrl?: string
  faviconUrl?: string
  feedType: FeedType
}

export async function discoverFeedFromUrl(url: string, feedType: FeedType = "rss"): Promise<DiscoveredFeed> {
  const parsed = await fetchAndParseFeed(url)

  const faviconUrl = await extractFaviconUrl(parsed.siteUrl ?? url)

  return {
    url,
    format: parsed.format,
    title: parsed.title,
    description: parsed.description,
    siteUrl: parsed.siteUrl,
    faviconUrl,
    feedType,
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

export async function discoverFeedFromWebsite(websiteUrl: string): Promise<string | null> {
  try {
    const urlObj = new URL(websiteUrl)
    const baseUrl = `${urlObj.protocol}//${urlObj.host}`

    const response = await fetch(websiteUrl, {
      headers: {
        "User-Agent": "Satiety/1.0 (RSS Reader)",
        Accept: "text/html",
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.status}`)
    }

    const html = await response.text()

    const linkMatches = html.matchAll(
      /<link[^>]*type=["']application\/(?:rss|atom)\+xml["'][^>]*>/gi
    )

    for (const match of linkMatches) {
      const hrefMatch = match[0].match(/href=["']([^"']+)["']/i)
      if (hrefMatch) {
        return resolveUrl(hrefMatch[1], baseUrl, urlObj.protocol)
      }
    }

    const alternateMatches = html.matchAll(
      /<link[^>]*rel=["']alternate["'][^>]*>/gi
    )

    for (const match of alternateMatches) {
      const linkTag = match[0]
      if (linkTag.includes("application/rss+xml") || linkTag.includes("application/atom+xml")) {
        const hrefMatch = linkTag.match(/href=["']([^"']+)["']/i)
        if (hrefMatch) {
          return resolveUrl(hrefMatch[1], baseUrl, urlObj.protocol)
        }
      }
    }

    const commonPaths = [
      "/feed",
      "/rss",
      "/feed.xml",
      "/rss.xml",
      "/atom.xml",
      "/feed.rss",
      "/index.xml",
      "/blog/feed",
      "/blog/rss",
    ]

    for (const path of commonPaths) {
      try {
        const feedUrl = `${baseUrl}${path}`
        const feedResponse = await fetch(feedUrl, {
          method: "HEAD",
          headers: {
            "User-Agent": "Satiety/1.0 (RSS Reader)",
          },
        })

        if (feedResponse.ok) {
          const contentType = feedResponse.headers.get("content-type") ?? ""
          if (
            contentType.includes("xml") ||
            contentType.includes("rss") ||
            contentType.includes("atom") ||
            contentType.includes("json")
          ) {
            return feedUrl
          }
        }
      } catch {
        continue
      }
    }

    return null
  } catch {
    return null
  }
}

function resolveUrl(href: string, baseUrl: string, protocol: string): string {
  if (href.startsWith("http")) {
    return href
  } else if (href.startsWith("//")) {
    return `${protocol}${href}`
  } else if (href.startsWith("/")) {
    return `${baseUrl}${href}`
  } else {
    return `${baseUrl}/${href}`
  }
}

async function discoverYouTubeFeed(url: string): Promise<DiscoveredFeed> {
  if (isYouTubeFeedUrl(url)) {
    const discovered = await discoverFeedFromUrl(url, "youtube")
    const avatar = await fetchChannelAvatar(discovered.siteUrl ?? url)
    return {
      ...discovered,
      faviconUrl: avatar ?? getYouTubeFallbackFavicon(),
    }
  }

  const channelId = await resolveYouTubeChannelId(url)
  if (!channelId) {
    throw new Error("Could not find YouTube channel ID from URL")
  }

  const feedUrl = getYouTubeFeedUrl(channelId)
  const discovered = await discoverFeedFromUrl(feedUrl, "youtube")

  const avatar = await fetchChannelAvatar(url)

  return {
    ...discovered,
    faviconUrl: avatar ?? getYouTubeFallbackFavicon(),
  }
}

async function discoverTwitchFeed(url: string): Promise<DiscoveredFeed> {
  if (isTwitchRssFeedUrl(url)) {
    const channelName = extractTwitchChannelName(url)
    const discovered = await discoverFeedFromUrl(url, "twitch")
    
    if (channelName) {
      const channelInfo = await fetchTwitchChannelInfo(channelName)
      return {
        ...discovered,
        title: `${channelInfo.title}'s VODs`,
        siteUrl: `https://www.twitch.tv/${channelName}`,
        faviconUrl: channelInfo.avatarUrl ?? getTwitchFallbackFavicon(),
      }
    }
    
    return {
      ...discovered,
      faviconUrl: getTwitchFallbackFavicon(),
    }
  }

  const channelName = extractTwitchChannelName(url)
  if (!channelName) {
    throw new Error("Could not find Twitch channel name from URL")
  }

  const feedUrl = getTwitchFeedUrl(channelName)
  const discovered = await discoverFeedFromUrl(feedUrl, "twitch")
  const channelInfo = await fetchTwitchChannelInfo(channelName)

  return {
    ...discovered,
    title: `${channelInfo.title}'s VODs`,
    siteUrl: `https://www.twitch.tv/${channelName}`,
    faviconUrl: channelInfo.avatarUrl ?? getTwitchFallbackFavicon(),
  }
}

export async function discoverFeed(url: string): Promise<DiscoveredFeed> {
  if (isYouTubeUrl(url)) {
    return await discoverYouTubeFeed(url)
  }

  if (isTwitchUrl(url) || isTwitchRssFeedUrl(url)) {
    return await discoverTwitchFeed(url)
  }

  if (isFeedUrl(url)) {
    try {
      return await discoverFeedFromUrl(url)
    } catch {
    }
  }

  const feedUrl = await discoverFeedFromWebsite(url)
  if (feedUrl) {
    return await discoverFeedFromUrl(feedUrl)
  }

  return await discoverFeedFromUrl(url)
}
