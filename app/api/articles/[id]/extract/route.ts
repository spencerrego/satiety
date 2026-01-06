import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { articles, feeds } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { extractArticleContent } from "@/lib/feeds/extractor"

type Params = Promise<{ id: string }>

export async function POST(request: Request, { params }: { params: Params }) {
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
        url: articles.url,
      })
      .from(articles)
      .where(eq(articles.id, articleId))

    if (!article) {
      return NextResponse.json(
        { error: "Article not found" },
        { status: 404 }
      )
    }

    if (!article.url) {
      return NextResponse.json(
        { error: "Article has no URL to extract from" },
        { status: 400 }
      )
    }

    const extracted = await extractArticleContent(article.url)

    if (!extracted || !extracted.content) {
      return NextResponse.json(
        { error: "Failed to extract content from article" },
        { status: 422 }
      )
    }

    await db
      .update(articles)
      .set({
        content: extracted.content,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, articleId))

    const [fullArticle] = await db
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

    return NextResponse.json(fullArticle)
  } catch (error) {
    console.error("Error extracting article content:", error)
    return NextResponse.json(
      { error: "Failed to extract article content" },
      { status: 500 }
    )
  }
}
