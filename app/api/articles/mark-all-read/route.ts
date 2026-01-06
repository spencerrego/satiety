import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { articles, feeds } from "@/lib/db/schema"
import { eq, and, sql, inArray } from "drizzle-orm"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { feedId, folderId } = body as {
      feedId?: number
      folderId?: number
    }

    let whereClause = eq(articles.isRead, false)

    if (feedId) {
      whereClause = and(whereClause, eq(articles.feedId, feedId))!
    } else if (folderId) {
      const folderFeeds = await db
        .select({ id: feeds.id })
        .from(feeds)
        .where(eq(feeds.folderId, folderId))
      
      const feedIds = folderFeeds.map((f) => f.id)
      
      if (feedIds.length > 0) {
        whereClause = and(whereClause, inArray(articles.feedId, feedIds))!
      } else {
        return NextResponse.json({ success: true, count: 0 })
      }
    }

    const result = await db
      .update(articles)
      .set({
        isRead: true,
        readAt: new Date(),
        updatedAt: new Date(),
      })
      .where(whereClause)

    const countResult = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(articles)
      .where(eq(articles.isRead, true))

    return NextResponse.json({
      success: true,
      count: countResult[0]?.count ?? 0,
    })
  } catch (error) {
    console.error("Error marking all as read:", error)
    return NextResponse.json(
      { error: "Failed to mark all as read" },
      { status: 500 }
    )
  }
}
