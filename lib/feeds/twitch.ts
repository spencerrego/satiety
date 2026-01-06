const TWITCH_HOSTS = ["twitch.tv", "www.twitch.tv", "m.twitch.tv"]
const TWITCH_RSS_BASE = "https://twitchrss.appspot.com/vodonly"
const TWITCH_FALLBACK_FAVICON = "https://static.twitchcdn.net/assets/favicon-32-e29e246c157142c94346.png"

export function isTwitchUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return TWITCH_HOSTS.some(
      (host) => urlObj.host === host || urlObj.host.endsWith("." + host)
    )
  } catch {
    return false
  }
}

export function isTwitchRssFeedUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return urlObj.host === "twitchrss.appspot.com"
  } catch {
    return false
  }
}

export function extractTwitchChannelName(url: string): string | null {
  try {
    const urlObj = new URL(url)

    if (urlObj.host === "twitchrss.appspot.com") {
      const match = urlObj.pathname.match(/^\/(vod|vodonly)\/([a-zA-Z0-9_]+)/)
      return match ? match[2].toLowerCase() : null
    }

    if (!isTwitchUrl(url)) return null

    const pathname = urlObj.pathname

    const channelMatch = pathname.match(/^\/([a-zA-Z0-9_]+)\/?$/)
    if (channelMatch) {
      const name = channelMatch[1].toLowerCase()
      const reservedPaths = [
        "directory",
        "videos",
        "clips",
        "settings",
        "subscriptions",
        "inventory",
        "wallet",
        "drops",
        "prime",
        "turbo",
        "products",
        "p",
        "search",
        "team",
        "jobs",
        "about",
      ]
      if (!reservedPaths.includes(name)) {
        return name
      }
    }

    const videoMatch = pathname.match(/^\/videos\/(\d+)/)
    if (videoMatch) {
      return null
    }

    const channelPathMatch = pathname.match(/^\/([a-zA-Z0-9_]+)\//)
    if (channelPathMatch) {
      return channelPathMatch[1].toLowerCase()
    }

    return null
  } catch {
    return null
  }
}

export function getTwitchFeedUrl(channelName: string): string {
  return `${TWITCH_RSS_BASE}/${channelName.toLowerCase()}`
}

export function extractTwitchVideoId(url: string): string | null {
  try {
    const urlObj = new URL(url)

    if (!isTwitchUrl(url)) return null

    const videoMatch = urlObj.pathname.match(/^\/videos\/(\d+)/)
    if (videoMatch) {
      return videoMatch[1]
    }

    return null
  } catch {
    return null
  }
}

export function getTwitchFallbackFavicon(): string {
  return TWITCH_FALLBACK_FAVICON
}

export async function fetchTwitchChannelInfo(
  channelName: string
): Promise<{ title: string; avatarUrl: string | null }> {
  try {
    const response = await fetch(`https://www.twitch.tv/${channelName}`, {
      headers: {
        "User-Agent": "Satiety/1.0 (RSS Reader)",
        Accept: "text/html",
      },
    })

    if (!response.ok) {
      return { title: channelName, avatarUrl: null }
    }

    const html = await response.text()

    const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/)
      ?? html.match(/<meta\s+content="([^"]+)"\s+property="og:title"/)
    const title = titleMatch ? titleMatch[1].replace(" - Twitch", "") : channelName

    const imageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/)
      ?? html.match(/<meta\s+content="([^"]+)"\s+property="og:image"/)
    const avatarUrl = imageMatch ? imageMatch[1] : null

    return { title, avatarUrl }
  } catch {
    return { title: channelName, avatarUrl: null }
  }
}

export function extractThumbnailFromDescription(description: string): string | null {
  const imgMatch = description.match(/src="([^"]+)"/)
  return imgMatch ? imgMatch[1] : null
}
