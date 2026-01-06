import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { folders, feeds, articles } from "@/lib/db/schema"
import { eq, max } from "drizzle-orm"
import { parseOpmlFromString } from "@/lib/feeds/opml"
import { fetchAndParseFeed } from "@/lib/feeds/fetcher"

interface ImportResult {
  foldersCreated: number
  feedsCreated: number
  feedsSkipped: number
  errors: string[]
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      )
    }

    const content = await file.text()
    const parsed = parseOpmlFromString(content)

    const result: ImportResult = {
      foldersCreated: 0,
      feedsCreated: 0,
      feedsSkipped: 0,
      errors: [],
    }

    const existingFeeds = await db.select({ url: feeds.url }).from(feeds)
    const existingUrls = new Set(existingFeeds.map((f) => f.url))

    const [maxPosition] = await db
      .select({ maxPos: max(folders.position) })
      .from(folders)
    let nextPosition = (maxPosition?.maxPos ?? -1) + 1

    const folderIdMap = new Map<string, number>()

    for (const folder of parsed.folders) {
      const [newFolder] = await db
        .insert(folders)
        .values({
          name: folder.name,
          position: nextPosition++,
        })
        .returning()

      folderIdMap.set(folder.name, newFolder.id)
      result.foldersCreated++

      for (const feed of folder.feeds) {
        if (existingUrls.has(feed.xmlUrl)) {
          result.feedsSkipped++
          continue
        }

        try {
          const [newFeed] = await db
            .insert(feeds)
            .values({
              title: feed.title,
              url: feed.xmlUrl,
              siteUrl: feed.htmlUrl ?? null,
              folderId: newFolder.id,
            })
            .returning()

          existingUrls.add(feed.xmlUrl)
          result.feedsCreated++

          fetchInitialArticles(newFeed.id, feed.xmlUrl).catch(() => {})
        } catch (error) {
          result.errors.push(`Failed to import feed: ${feed.title}`)
        }
      }
    }

    for (const feed of parsed.feeds) {
      if (existingUrls.has(feed.xmlUrl)) {
        result.feedsSkipped++
        continue
      }

      try {
        const [newFeed] = await db
          .insert(feeds)
          .values({
            title: feed.title,
            url: feed.xmlUrl,
            siteUrl: feed.htmlUrl ?? null,
          })
          .returning()

        existingUrls.add(feed.xmlUrl)
        result.feedsCreated++

        fetchInitialArticles(newFeed.id, feed.xmlUrl).catch(() => {})
      } catch (error) {
        result.errors.push(`Failed to import feed: ${feed.title}`)
      }
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error importing OPML:", error)

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Failed to import OPML" },
      { status: 500 }
    )
  }
}

async function fetchInitialArticles(feedId: number, feedUrl: string) {
  try {
    const parsed = await fetchAndParseFeed(feedUrl)

    if (parsed.items.length > 0) {
      await db.insert(articles).values(
        parsed.items.map((item) => ({
          feedId,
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
    }

    await db
      .update(feeds)
      .set({ lastFetchedAt: new Date() })
      .where(eq(feeds.id, feedId))
  } catch (error) {
    console.error(`Error fetching articles for feed ${feedId}:`, error)
  }
}
