import { db } from "./index"
import { feeds, articles } from "./schema"
import { eq } from "drizzle-orm"
import { fetchAndParseFeed } from "../feeds/fetcher"

const defaultFeeds = [
  {
    title: "Hacker News",
    url: "https://news.ycombinator.com/rss",
    siteUrl: "https://news.ycombinator.com",
    description: "Links for the intellectually curious, ranked by readers",
    faviconUrl: "https://news.ycombinator.com/favicon.ico",
  },
  {
    title: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/index",
    siteUrl: "https://arstechnica.com",
    description: "The PC enthusiast's resource",
    faviconUrl: "https://cdn.arstechnica.net/favicon.ico",
  },
  {
    title: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
    siteUrl: "https://www.theverge.com",
    description: "Covering the intersection of technology, science, art, and culture",
    faviconUrl: "https://www.theverge.com/favicon.ico",
  },
  {
    title: "Daring Fireball",
    url: "https://daringfireball.net/feeds/main",
    siteUrl: "https://daringfireball.net",
    description: "By John Gruber",
    faviconUrl: "https://daringfireball.net/favicon.ico",
  },
  {
    title: "CSS-Tricks",
    url: "https://css-tricks.com/feed/",
    siteUrl: "https://css-tricks.com",
    description: "Daily articles about CSS, HTML, JavaScript, and all things related to web design and development",
    faviconUrl: "https://css-tricks.com/favicon.ico",
  },
]

export async function seed() {
  console.log("Seeding database with default feeds...")

  for (const feedData of defaultFeeds) {
    const existing = await db
      .select()
      .from(feeds)
      .where(eq(feeds.url, feedData.url))
      .limit(1)

    if (existing.length > 0) {
      console.log(`Skipping ${feedData.title} (already exists)`)
      continue
    }

    console.log(`Adding ${feedData.title}...`)

    const [newFeed] = await db
      .insert(feeds)
      .values(feedData)
      .returning()

    try {
      const parsed = await fetchAndParseFeed(feedData.url)

      if (parsed.items.length > 0) {
        await db.insert(articles).values(
          parsed.items.slice(0, 20).map((item) => ({
            feedId: newFeed.id,
            guid: item.guid,
            title: item.title,
            url: item.url,
            author: item.author,
            summary: item.summary,
            content: item.content,
            imageUrl: item.imageUrl,
            publishedAt: item.publishedAt,
          }))
        )
        console.log(`  Added ${Math.min(parsed.items.length, 20)} articles`)
      }

      await db
        .update(feeds)
        .set({ lastFetchedAt: new Date() })
        .where(eq(feeds.id, newFeed.id))
    } catch (error) {
      console.error(`  Error fetching articles: ${error}`)
    }
  }

  console.log("Seeding complete!")
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Seed failed:", error)
      process.exit(1)
    })
}
