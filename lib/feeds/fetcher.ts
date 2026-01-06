import { parseFeed } from "feedsmith"

export type FeedFormat = "rss" | "atom" | "json" | "rdf"

export interface FeedItem {
  guid: string
  title: string
  url: string
  author?: string
  summary?: string
  content?: string
  imageUrl?: string
  publishedAt?: Date
  isShort?: boolean
}

export interface ParsedFeed {
  format: FeedFormat
  title: string
  description?: string
  siteUrl?: string
  items: FeedItem[]
}

export async function fetchAndParseFeed(url: string): Promise<ParsedFeed> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Satiety/1.0 (RSS Reader)",
      Accept:
        "application/rss+xml, application/atom+xml, application/json, application/xml, text/xml, */*",
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch feed: ${response.status} ${response.statusText}`)
  }

  const content = await response.text()
  return parseFeedContent(content)
}

export function parseFeedContent(content: string): ParsedFeed {
  const result = parseFeed(content)

  if (!result.feed) {
    throw new Error("Failed to parse feed content")
  }

  const { format, feed } = result

  const items: FeedItem[] = []

  if (format === "rss" && "items" in feed && feed.items) {
    for (const item of feed.items) {
      items.push({
        guid: item.guid?.value ?? item.link ?? crypto.randomUUID(),
        title: item.title ?? "Untitled",
        url: item.link ?? "",
        author: item.authors?.[0],
        summary: item.description,
        content: item.content?.encoded,
        imageUrl: item.enclosures?.[0]?.url,
        publishedAt: item.pubDate ? new Date(item.pubDate) : undefined,
      })
    }
  } else if (format === "atom" && "entries" in feed && feed.entries) {
    for (const entry of feed.entries) {
      const entryUrl = entry.links?.[0]?.href ?? ""
      const isShort = entryUrl.includes("/shorts/")
      items.push({
        guid: entry.id ?? entryUrl ?? crypto.randomUUID(),
        title: entry.title ?? "Untitled",
        url: entryUrl,
        author: entry.authors?.[0]?.name,
        summary: entry.summary,
        content: typeof entry.content === "string" ? entry.content : (entry.content as { value?: string } | undefined)?.value,
        publishedAt: entry.published ? new Date(entry.published) : undefined,
        isShort,
      })
    }
  } else if (format === "json" && "items" in feed && feed.items) {
    for (const item of feed.items) {
      items.push({
        guid: item.id ?? item.url ?? crypto.randomUUID(),
        title: item.title ?? "Untitled",
        url: item.url ?? "",
        author: item.authors?.[0]?.name,
        summary: item.summary,
        content: item.content_html ?? item.content_text,
        imageUrl: item.image,
        publishedAt: item.date_published ? new Date(item.date_published) : undefined,
      })
    }
  }

  let feedTitle = "Untitled Feed"
  let feedDescription: string | undefined
  let feedSiteUrl: string | undefined

  if (format === "rss" && "title" in feed) {
    feedTitle = feed.title ?? feedTitle
    feedDescription = feed.description
    feedSiteUrl = feed.link
  } else if (format === "atom" && "title" in feed) {
    feedTitle = feed.title ?? feedTitle
    feedDescription = feed.subtitle
    feedSiteUrl = feed.links?.find((l) => l.rel === "alternate")?.href
  } else if (format === "json" && "title" in feed) {
    feedTitle = feed.title ?? feedTitle
    feedDescription = feed.description
    feedSiteUrl = feed.home_page_url
  }

  return {
    format: format as FeedFormat,
    title: feedTitle,
    description: feedDescription,
    siteUrl: feedSiteUrl,
    items,
  }
}
