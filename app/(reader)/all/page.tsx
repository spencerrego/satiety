import { getArticles } from "@/lib/db/queries/articles"
import { FeedPageClient } from "@/components/feed-page-client"

export default async function AllArticlesPage() {
  const articles = await getArticles({})

  return (
    <FeedPageClient
      title="All Articles"
      articles={articles}
      emptyMessage="No articles yet"
      emptyAction="Add some feeds to get started"
    />
  )
}
