import { db } from "@/lib/db"
import { feeds, articles, folders } from "@/lib/db/schema"
import { eq, sql } from "drizzle-orm"

export interface FeedWithCount {
  id: number
  title: string
  url: string
  siteUrl: string | null
  description: string | null
  faviconUrl: string | null
  folderId: number | null
  lastFetchedAt: Date | null
  errorCount: number
  createdAt: Date
  updatedAt: Date
  unreadCount: number
}

export interface FolderWithFeeds {
  folder: {
    id: number
    name: string
    icon: string | null
    color: string | null
    position: number
    createdAt: Date
    updatedAt: Date
  }
  feeds: FeedWithCount[]
  unreadCount: number
}

export interface FeedsGrouped {
  folders: FolderWithFeeds[]
  uncategorized: FeedWithCount[]
}

export async function getFeedsWithCounts(): Promise<FeedsGrouped> {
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

  const grouped: FeedsGrouped = {
    folders: [],
    uncategorized: [],
  }

  for (const folder of allFolders) {
    const folderFeeds = feedsWithCounts.filter((f) => f.folderId === folder.id)
    const unreadCount = folderFeeds.reduce((sum, f) => sum + f.unreadCount, 0)

    grouped.folders.push({
      folder,
      feeds: folderFeeds,
      unreadCount,
    })
  }

  grouped.uncategorized = feedsWithCounts.filter((f) => f.folderId === null)

  return grouped
}

export async function getFeedById(id: number): Promise<FeedWithCount | null> {
  const [result] = await db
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
    .where(eq(feeds.id, id))
    .groupBy(feeds.id)

  return result ?? null
}

export async function getTotalUnreadCount(): Promise<number> {
  const [result] = await db
    .select({
      count: sql<number>`count(case when ${articles.isRead} = false then 1 end)`.mapWith(Number),
    })
    .from(articles)

  return result?.count ?? 0
}

export async function getFolderById(id: number) {
  const [result] = await db
    .select()
    .from(folders)
    .where(eq(folders.id, id))

  return result ?? null
}
