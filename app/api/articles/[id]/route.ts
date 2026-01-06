import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { articles, feeds } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

type Params = Promise<{ id: string }>

export async function GET(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const articleId = parseInt(id, 10)

    if (isNaN(articleId)) {
      return NextResponse.json(
        { error: "Invalid article ID" },
        { status: 400 }
      )
    }

    const [article] = await db
      .select({
        id: articles.id,
        feedId: articles.feedId,
        guid: articles.guid,
        title: articles.title,
        url: articles.url,
        author: articles.author,
        summary: articles.summary,
        content: articles.content,
        imageUrl: articles.imageUrl,
        publishedAt: articles.publishedAt,
        isRead: articles.isRead,
        isStarred: articles.isStarred,
        isReadLater: articles.isReadLater,
        readAt: articles.readAt,
        createdAt: articles.createdAt,
        updatedAt: articles.updatedAt,
        feedTitle: feeds.title,
        feedFaviconUrl: feeds.faviconUrl,
      })
      .from(articles)
      .innerJoin(feeds, eq(articles.feedId, feeds.id))
      .where(eq(articles.id, articleId))

    if (!article) {
      return NextResponse.json(
        { error: "Article not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(article)
  } catch (error) {
    console.error("Error fetching article:", error)
    return NextResponse.json(
      { error: "Failed to fetch article" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const articleId = parseInt(id, 10)

    if (isNaN(articleId)) {
      return NextResponse.json(
        { error: "Invalid article ID" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { isRead, isStarred, isReadLater } = body as {
      isRead?: boolean
      isStarred?: boolean
      isReadLater?: boolean
    }

    const updateData: {
      isRead?: boolean
      isStarred?: boolean
      isReadLater?: boolean
      readAt?: Date | null
      updatedAt: Date
    } = {
      updatedAt: new Date(),
    }

    if (isRead !== undefined) {
      updateData.isRead = isRead
      updateData.readAt = isRead ? new Date() : null
    }

    if (isStarred !== undefined) {
      updateData.isStarred = isStarred
    }

    if (isReadLater !== undefined) {
      updateData.isReadLater = isReadLater
    }

    const [updatedArticle] = await db
      .update(articles)
      .set(updateData)
      .where(eq(articles.id, articleId))
      .returning()

    if (!updatedArticle) {
      return NextResponse.json(
        { error: "Article not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(updatedArticle)
  } catch (error) {
    console.error("Error updating article:", error)
    return NextResponse.json(
      { error: "Failed to update article" },
      { status: 500 }
    )
  }
}
