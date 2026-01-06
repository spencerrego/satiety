import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles, folders } from "@/lib/db/schema"
import { eq, sql, isNull } from "drizzle-orm"

export async function GET() {
  try {
    const feedsWithCounts = await db
      .select({
        id: feeds.id,
        title: feeds.title,
        url: feeds.url,
        siteUrl: feeds.siteUrl,
        description: feeds.description,
        faviconUrl: feeds.faviconUrl,
        folderId: feeds.folderId,
        lastFetchedAt: feeds.lastFetchedAt,
        errorCount: feeds.errorCount,
        createdAt: feeds.createdAt,
        updatedAt: feeds.updatedAt,
        unreadCount: sql<number>`count(case when ${articles.isRead} = false then 1 end)`.mapWith(Number),
      })
      .from(feeds)
      .leftJoin(articles, eq(articles.feedId, feeds.id))
      .groupBy(feeds.id)
      .orderBy(feeds.title)

    const allFolders = await db
      .select()
      .from(folders)
      .orderBy(folders.position, folders.name)

    const grouped: {
      folders: Array<{
        folder: typeof allFolders[0]
        feeds: typeof feedsWithCounts
      }>
      uncategorized: typeof feedsWithCounts
    } = {
      folders: [],
      uncategorized: [],
    }

    for (const folder of allFolders) {
      grouped.folders.push({
        folder,
        feeds: feedsWithCounts.filter((f) => f.folderId === folder.id),
      })
    }

    grouped.uncategorized = feedsWithCounts.filter((f) => f.folderId === null)

    return NextResponse.json(grouped)
  } catch (error) {
    console.error("Error fetching feeds:", error)
    return NextResponse.json(
      { error: "Failed to fetch feeds" },
      { status: 500 }
    )
  }
}
