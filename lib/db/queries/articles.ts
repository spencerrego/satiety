import { db } from "@/lib/db"
import { articles, feeds } from "@/lib/db/schema"
import { eq, and, or, desc, sql, ilike, inArray } from "drizzle-orm"

export interface ArticleFilters {
  feedId?: number
  folderId?: number
  isRead?: boolean
  isStarred?: boolean
  isReadLater?: boolean
  hideShorts?: boolean
  search?: string
  limit?: number
  offset?: number
}

export interface ArticleWithFeed {
  id: number
  feedId: number
  guid: string
  title: string
  url: string
  author: string | null
  summary: string | null
  content: string | null
  imageUrl: string | null
  publishedAt: Date | null
  isRead: boolean
  isStarred: boolean
  isReadLater: boolean
  isShort: boolean
  readAt: Date | null
  createdAt: Date
  updatedAt: Date
  feedTitle: string
  feedFaviconUrl: string | null
  feedType: string
}

export async function getArticles(filters: ArticleFilters = {}): Promise<ArticleWithFeed[]> {
  const {
    feedId,
    folderId,
    isRead,
    isStarred,
    isReadLater,
    hideShorts,
    search,
    limit = 50,
    offset = 0,
  } = filters

  const conditions = []

  if (feedId !== undefined) {
    conditions.push(eq(articles.feedId, feedId))
  }

  if (folderId !== undefined) {
    const feedsInFolder = await db
      .select({ id: feeds.id })
      .from(feeds)
      .where(eq(feeds.folderId, folderId))

    const feedIds = feedsInFolder.map((f) => f.id)

    if (feedIds.length > 0) {
      conditions.push(inArray(articles.feedId, feedIds))
    } else {
      return []
    }
  }

  if (isRead !== undefined) {
    conditions.push(eq(articles.isRead, isRead))
  }

  if (isStarred !== undefined) {
    conditions.push(eq(articles.isStarred, isStarred))
  }

  if (isReadLater !== undefined) {
    conditions.push(eq(articles.isReadLater, isReadLater))
  }

  if (search) {
    conditions.push(
      or(
        ilike(articles.title, `%${search}%`),
        ilike(articles.summary, `%${search}%`)
      )
    )
  }

  if (hideShorts) {
    conditions.push(eq(articles.isShort, false))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const result = await db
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
      isShort: articles.isShort,
      readAt: articles.readAt,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt,
      feedTitle: feeds.title,
      feedFaviconUrl: feeds.faviconUrl,
      feedType: feeds.feedType,
    })
    .from(articles)
    .innerJoin(feeds, eq(articles.feedId, feeds.id))
    .where(whereClause)
    .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
    .limit(limit)
    .offset(offset)

  return result
}

export async function getArticleById(id: number): Promise<ArticleWithFeed | null> {
  const [result] = await db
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
      isShort: articles.isShort,
      readAt: articles.readAt,
      createdAt: articles.createdAt,
      updatedAt: articles.updatedAt,
      feedTitle: feeds.title,
      feedFaviconUrl: feeds.faviconUrl,
      feedType: feeds.feedType,
    })
    .from(articles)
    .innerJoin(feeds, eq(articles.feedId, feeds.id))
    .where(eq(articles.id, id))
    .limit(1)

  return result ?? null
}

export async function getArticleCounts() {
  const [counts] = await db
    .select({
      total: sql<number>`count(*)`.mapWith(Number),
      unread: sql<number>`count(case when ${articles.isRead} = false then 1 end)`.mapWith(Number),
      starred: sql<number>`count(case when ${articles.isStarred} = true then 1 end)`.mapWith(Number),
      readLater: sql<number>`count(case when ${articles.isReadLater} = true then 1 end)`.mapWith(Number),
    })
    .from(articles)

  return counts ?? { total: 0, unread: 0, starred: 0, readLater: 0 }
}
