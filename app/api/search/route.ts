import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { articles, feeds } from "@/lib/db/schema"
import { eq, or, ilike, desc } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query || query.length < 2) {
      return NextResponse.json({ articles: [] })
    }

    const results = await db
      .select({
        id: articles.id,
        title: articles.title,
        url: articles.url,
        summary: articles.summary,
        publishedAt: articles.publishedAt,
        isRead: articles.isRead,
        feedId: articles.feedId,
        feedTitle: feeds.title,
        feedFaviconUrl: feeds.faviconUrl,
      })
      .from(articles)
      .innerJoin(feeds, eq(articles.feedId, feeds.id))
      .where(
        or(
          ilike(articles.title, `%${query}%`),
          ilike(articles.summary, `%${query}%`)
        )
      )
      .orderBy(desc(articles.publishedAt))
      .limit(20)

    return NextResponse.json({ articles: results })
  } catch (error) {
    console.error("Error searching articles:", error)
    return NextResponse.json(
      { error: "Failed to search articles" },
      { status: 500 }
    )
  }
}
