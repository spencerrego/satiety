import { notFound } from "next/navigation"
import { getArticles } from "@/lib/db/queries/articles"
import { getFeedById } from "@/lib/db/queries/feeds"
import { FeedPageClient } from "@/components/feed-page-client"

type Params = Promise<{ id: string }>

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

  const articles = await getArticles({ feedId })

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
