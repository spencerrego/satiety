import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "Read Later",
}

export default async function ReadLaterPage() {
  const articles = await getArticles({ isReadLater: true })

  return (
    <FeedPageClient
      title="Read Later"
      articles={articles}
      emptyMessage="No articles saved for later"
      emptyAction="Save articles to read them later"
    />
  )
}
