import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "Starred",
}

export default async function StarredPage() {
  const articles = await getArticles({ isStarred: true })

  return (
    <FeedPageClient
      title="Starred"
      articles={articles}
      emptyMessage="No starred articles"
      emptyAction="Star articles to save them here"
    />
  )
}
