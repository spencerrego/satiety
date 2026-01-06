import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { feeds, articles, folders } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"
import { discoverFeed } from "@/lib/feeds/discover"
import { fetchAndParseFeed } from "@/lib/feeds/fetcher"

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

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { url, folderId } = body as { url: string; folderId?: number }

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      )
    }

    const existingFeed = await db
      .select()
      .from(feeds)
      .where(eq(feeds.url, url))
      .limit(1)

    if (existingFeed.length > 0) {
      return NextResponse.json(
        { error: "Feed already exists", feed: existingFeed[0] },
        { status: 409 }
      )
    }

    const discovered = await discoverFeed(url)

    const [newFeed] = await db
      .insert(feeds)
      .values({
        title: discovered.title,
        url: discovered.url,
        siteUrl: discovered.siteUrl,
        description: discovered.description,
        faviconUrl: discovered.faviconUrl,
        feedType: discovered.feedType,
        folderId: folderId ?? null,
      })
      .returning()

    try {
      const parsed = await fetchAndParseFeed(discovered.url)

      if (parsed.items.length > 0) {
        await db.insert(articles).values(
          parsed.items.map((item) => ({
            feedId: newFeed.id,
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
      }

      await db
        .update(feeds)
        .set({ lastFetchedAt: new Date() })
        .where(eq(feeds.id, newFeed.id))
    } catch (fetchError) {
      console.error("Error fetching initial articles:", fetchError)
    }

    return NextResponse.json(newFeed, { status: 201 })
  } catch (error) {
    console.error("Error creating feed:", error)

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Failed to create feed" },
      { status: 500 }
    )
  }
}
