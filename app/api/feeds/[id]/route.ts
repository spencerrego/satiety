import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"

type Params = Promise<{ id: string }>

export async function GET(request: Request, { params }: { params: Params }) {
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
      .where(eq(feeds.id, feedId))
      .groupBy(feeds.id)

    if (!feed) {
      return NextResponse.json(
        { error: "Feed not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(feed)
  } catch (error) {
    console.error("Error fetching feed:", error)
    return NextResponse.json(
      { error: "Failed to fetch feed" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const feedId = parseInt(id, 10)

    if (isNaN(feedId)) {
      return NextResponse.json(
        { error: "Invalid feed ID" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { title, folderId } = body as { title?: string; folderId?: number | null }

    const updateData: { title?: string; folderId?: number | null; updatedAt: Date } = {
      updatedAt: new Date(),
    }

    if (title !== undefined) {
      updateData.title = title
    }

    if (folderId !== undefined) {
      updateData.folderId = folderId
    }

    const [updatedFeed] = await db
      .update(feeds)
      .set(updateData)
      .where(eq(feeds.id, feedId))
      .returning()

    if (!updatedFeed) {
      return NextResponse.json(
        { error: "Feed not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(updatedFeed)
  } catch (error) {
    console.error("Error updating feed:", error)
    return NextResponse.json(
      { error: "Failed to update feed" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const feedId = parseInt(id, 10)

    if (isNaN(feedId)) {
      return NextResponse.json(
        { error: "Invalid feed ID" },
        { status: 400 }
      )
    }

    const [deletedFeed] = await db
      .delete(feeds)
      .where(eq(feeds.id, feedId))
      .returning()

    if (!deletedFeed) {
      return NextResponse.json(
        { error: "Feed not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting feed:", error)
    return NextResponse.json(
      { error: "Failed to delete feed" },
      { status: 500 }
    )
  }
}
