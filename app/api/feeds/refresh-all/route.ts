import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { fetchAndParseFeed } from "@/lib/feeds/fetcher"

export async function POST() {
  try {
    const allFeeds = await db.select().from(feeds)

    const results = await Promise.allSettled(
      allFeeds.map(async (feed) => {
        try {
          const parsed = await fetchAndParseFeed(feed.url)

          const existingGuids = await db
            .select({ guid: articles.guid })
            .from(articles)
            .where(eq(articles.feedId, feed.id))

          const existingGuidSet = new Set(existingGuids.map((a) => a.guid))
          const newItems = parsed.items.filter((item) => !existingGuidSet.has(item.guid))

          let insertedCount = 0

          if (newItems.length > 0) {
            await db.insert(articles).values(
              newItems.map((item) => ({
                feedId: feed.id,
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
            .where(eq(feeds.id, feed.id))

          return { feedId: feed.id, success: true, newArticles: insertedCount }
        } catch (error) {
          console.error(`Error refreshing feed ${feed.id}:`, error)

          await db
            .update(feeds)
            .set({
              errorCount: feed.errorCount + 1,
              updatedAt: new Date(),
            })
            .where(eq(feeds.id, feed.id))

          return { feedId: feed.id, success: false, error: String(error) }
        }
      })
    )

    const summary = results.reduce(
      (acc, result) => {
        if (result.status === "fulfilled") {
          if (result.value.success) {
            acc.successful++
            acc.totalNewArticles += result.value.newArticles ?? 0
          } else {
            acc.failed++
          }
        } else {
          acc.failed++
        }
        return acc
      },
      { successful: 0, failed: 0, totalNewArticles: 0 }
    )

    return NextResponse.json({
      success: true,
      feedsRefreshed: summary.successful,
      feedsFailed: summary.failed,
      totalNewArticles: summary.totalNewArticles,
    })
  } catch (error) {
    console.error("Error refreshing all feeds:", error)
    return NextResponse.json(
      { error: "Failed to refresh feeds" },
      { status: 500 }
    )
  }
}
