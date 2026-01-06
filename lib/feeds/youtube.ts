/**
 * YouTube feed utilities for parsing URLs and extracting channel information
 */

const YOUTUBE_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]

const YOUTUBE_FEED_URL_BASE = "https://www.youtube.com/feeds/videos.xml"

/**
 * Check if a URL is a YouTube URL
 */
export function isYouTubeUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return YOUTUBE_HOSTS.some(
      (host) => urlObj.host === host || urlObj.host.endsWith("." + host)
    )
  } catch {
    return false
  }
}

/**
 * Check if a URL is already a YouTube RSS feed URL
 */
export function isYouTubeFeedUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return (
      isYouTubeUrl(url) &&
      urlObj.pathname === "/feeds/videos.xml" &&
      (urlObj.searchParams.has("channel_id") ||
        urlObj.searchParams.has("playlist_id"))
    )
  } catch {
    return false
  }
}

/**
 * Extract channel ID directly from a YouTube URL if present
 * Returns null if channel ID needs to be fetched from page
 */
export function extractChannelIdFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url)

    // Direct channel URL: /channel/UC...
    const channelMatch = urlObj.pathname.match(/^\/channel\/(UC[\w-]+)/)
    if (channelMatch) {
      return channelMatch[1]
    }

    // Already a feed URL with channel_id parameter
    if (urlObj.pathname === "/feeds/videos.xml") {
      const channelId = urlObj.searchParams.get("channel_id")
      if (channelId) {
        return channelId
      }
    }

    return null
  } catch {
    return null
  }
}

/**
 * Extract the handle or custom URL path from a YouTube URL
 * Used when we need to fetch the page to get the channel ID
 */
export function extractYouTubeIdentifier(
  url: string
): { type: "handle" | "custom" | "user"; value: string } | null {
  try {
    const urlObj = new URL(url)
    const pathname = urlObj.pathname

    // Handle URL: /@username
    const handleMatch = pathname.match(/^\/@([\w.-]+)/)
    if (handleMatch) {
      return { type: "handle", value: handleMatch[1] }
    }

    // Custom URL: /c/customname
    const customMatch = pathname.match(/^\/c\/([\w.-]+)/)
    if (customMatch) {
      return { type: "custom", value: customMatch[1] }
    }

    // User URL: /user/username
    const userMatch = pathname.match(/^\/user\/([\w.-]+)/)
    if (userMatch) {
      return { type: "user", value: userMatch[1] }
    }

    return null
  } catch {
    return null
  }
}

/**
 * Fetch channel ID from a YouTube page by parsing the HTML
 * This is needed for @handles, /c/, and /user/ URLs
 */
export async function fetchChannelIdFromPage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Satiety/1.0 (RSS Reader)",
        Accept: "text/html",
      },
    })

    if (!response.ok) {
      return null
    }

    const html = await response.text()

    // Try to find channel ID in various places in the HTML

    // Method 1: Look for canonical channel URL
    const canonicalMatch = html.match(
      /<link[^>]*rel="canonical"[^>]*href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]+)"[^>]*>/
    )
    if (canonicalMatch) {
      return canonicalMatch[1]
    }

    // Method 2: Look for channel ID in meta tags
    const metaMatch = html.match(
      /<meta[^>]*itemprop="channelId"[^>]*content="(UC[\w-]+)"[^>]*>/
    )
    if (metaMatch) {
      return metaMatch[1]
    }

    // Method 3: Look for channel ID in the page data
    const dataMatch = html.match(/"channelId"\s*:\s*"(UC[\w-]+)"/)
    if (dataMatch) {
      return dataMatch[1]
    }

    // Method 4: Look for externalId in ytInitialData
    const externalIdMatch = html.match(/"externalId"\s*:\s*"(UC[\w-]+)"/)
    if (externalIdMatch) {
      return externalIdMatch[1]
    }

    return null
  } catch {
    return null
  }
}

/**
 * Fetch channel avatar URL from a YouTube page
 * Returns null if not found - caller should use fallback YouTube icon
 */
export async function fetchChannelAvatar(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Satiety/1.0 (RSS Reader)",
        Accept: "text/html",
      },
    })

    if (!response.ok) {
      return null
    }

    const html = await response.text()

    // Try to find og:image meta tag (usually the channel avatar)
    const ogImageMatch = html.match(
      /<meta[^>]*property="og:image"[^>]*content="([^"]+)"[^>]*>/
    ) ?? html.match(
      /<meta[^>]*content="([^"]+)"[^>]*property="og:image"[^>]*>/
    )

    if (ogImageMatch) {
      return ogImageMatch[1]
    }

    // Try to find avatar in the page data
    const avatarMatch = html.match(
      /"avatar"\s*:\s*\{[^}]*"thumbnails"\s*:\s*\[\s*\{[^}]*"url"\s*:\s*"([^"]+)"/
    )
    if (avatarMatch) {
      return avatarMatch[1]
    }

    return null
  } catch {
    return null
  }
}

/**
 * Get the RSS feed URL for a YouTube channel
 */
export function getYouTubeFeedUrl(channelId: string): string {
  return `${YOUTUBE_FEED_URL_BASE}?channel_id=${channelId}`
}

/**
 * Extract video ID from a YouTube video URL
 */
export function extractVideoId(url: string): string | null {
  try {
    const urlObj = new URL(url)

    // Standard watch URL: /watch?v=VIDEO_ID
    if (urlObj.pathname === "/watch") {
      return urlObj.searchParams.get("v")
    }

    // Short URL: youtu.be/VIDEO_ID
    if (urlObj.host === "youtu.be") {
      return urlObj.pathname.slice(1).split("/")[0] || null
    }

    // Shorts URL: /shorts/VIDEO_ID
    const shortsMatch = urlObj.pathname.match(/^\/shorts\/([\w-]+)/)
    if (shortsMatch) {
      return shortsMatch[1]
    }

    // Embed URL: /embed/VIDEO_ID
    const embedMatch = urlObj.pathname.match(/^\/embed\/([\w-]+)/)
    if (embedMatch) {
      return embedMatch[1]
    }

    // Live URL: /live/VIDEO_ID
    const liveMatch = urlObj.pathname.match(/^\/live\/([\w-]+)/)
    if (liveMatch) {
      return liveMatch[1]
    }

    return null
  } catch {
    return null
  }
}

/**
 * Check if a YouTube video URL is a Short
 */
export function isYouTubeShort(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return urlObj.pathname.startsWith("/shorts/")
  } catch {
    return false
  }
}

/**
 * Get the YouTube fallback favicon URL
 */
export function getYouTubeFallbackFavicon(): string {
  return "https://www.youtube.com/s/desktop/73a518d0/img/favicon_144x144.png"
}

/**
 * Resolve a YouTube URL to a channel ID
 * Handles all URL formats: @handle, /channel/, /c/, /user/, feed URLs
 */
export async function resolveYouTubeChannelId(url: string): Promise<string | null> {
  // First try to extract directly from URL
  const directId = extractChannelIdFromUrl(url)
  if (directId) {
    return directId
  }

  // Check if it's a recognizable YouTube URL format that needs page fetching
  const identifier = extractYouTubeIdentifier(url)
  if (identifier) {
    return await fetchChannelIdFromPage(url)
  }

  // If it's a YouTube URL but we couldn't identify the format,
  // try fetching the page anyway (might be a custom domain redirect)
  if (isYouTubeUrl(url)) {
    return await fetchChannelIdFromPage(url)
  }

  return null
}
