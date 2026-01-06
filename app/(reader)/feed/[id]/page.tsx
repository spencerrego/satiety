import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getArticles } from "@/lib/db/queries/articles"
import { getFeedById } from "@/lib/db/queries/feeds"
import { getUserPrefs } from "@/lib/db/queries/user-prefs"
import { FeedPageClient } from "@/components/feed-page-client"

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  const feedId = parseInt(id, 10)
  
  if (isNaN(feedId)) {
    return { title: "Feed Not Found" }
  }

  const feed = await getFeedById(feedId)
  
  return {
    title: feed?.title ?? "Feed",
  }
}

export default async function FeedPage({ params }: { params: Params }) {
  const { id } = await params
  const feedId = parseInt(id, 10)

  if (isNaN(feedId)) {
    notFound()
  }

  const feed = await getFeedById(feedId)

  if (!feed) {
    notFound()
  }

  const prefs = await getUserPrefs()
  const articles = await getArticles({ feedId, hideShorts: prefs.hideShorts })

  return (
    <FeedPageClient
      title={feed.title}
      articles={articles}
      feedId={feedId}
      showRefresh
      emptyMessage={`No articles from ${feed.title}`}
      emptyAction="Refresh to check for new articles"
    />
  )
}
