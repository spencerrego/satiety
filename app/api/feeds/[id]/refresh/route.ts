import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { fetchAndParseFeed } from "@/lib/feeds/fetcher"

type Params = Promise<{ id: string }>

export async function POST(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const feedId = parseInt(id, 10)

    if (isNaN(feedId)) {
      return NextResponse.json(
        { error: "Invalid feed ID" },
        { status: 400 }
      )
    }

    const [feed] = await db
      .select()
      .from(feeds)
      .where(eq(feeds.id, feedId))

    if (!feed) {
      return NextResponse.json(
        { error: "Feed not found" },
        { status: 404 }
      )
    }

    const parsed = await fetchAndParseFeed(feed.url)

    const existingGuids = await db
      .select({ guid: articles.guid })
      .from(articles)
      .where(eq(articles.feedId, feedId))

    const existingGuidSet = new Set(existingGuids.map((a) => a.guid))

    const newItems = parsed.items.filter((item) => !existingGuidSet.has(item.guid))

    let insertedCount = 0

    if (newItems.length > 0) {
      await db.insert(articles).values(
        newItems.map((item) => ({
          feedId,
          guid: item.guid,
          title: item.title,
          url: item.url,
          author: item.author,
          summary: item.summary,
          content: item.content,
          imageUrl: item.imageUrl,
          publishedAt: item.publishedAt,
          isShort: item.isShort ?? false,
        }))
      )
      insertedCount = newItems.length
    }

    await db
      .update(feeds)
      .set({
        lastFetchedAt: new Date(),
        errorCount: 0,
        updatedAt: new Date(),
      })
      .where(eq(feeds.id, feedId))

    return NextResponse.json({
      success: true,
      newArticles: insertedCount,
    })
  } catch (error) {
    console.error("Error refreshing feed:", error)

    const { id } = await params
    const feedId = parseInt(id, 10)

    if (!isNaN(feedId)) {
      await db
        .update(feeds)
        .set({
          errorCount: feeds.errorCount,
          updatedAt: new Date(),
        })
        .where(eq(feeds.id, feedId))
    }

    return NextResponse.json(
      { error: "Failed to refresh feed" },
      { status: 500 }
    )
  }
}
