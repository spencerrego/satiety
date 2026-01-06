import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles } from "@/lib/db/schema"
import { eq, and, sql } from "drizzle-orm"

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

    const result = await db
      .update(articles)
      .set({
        isRead: true,
        readAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(articles.feedId, feedId),
          eq(articles.isRead, false)
        )
      )

    const countResult = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(articles)
      .where(
        and(
          eq(articles.feedId, feedId),
          eq(articles.isRead, true)
        )
      )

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
