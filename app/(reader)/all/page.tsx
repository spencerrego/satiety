import { getArticles } from "@/lib/db/queries/articles"
import { FeedLayout } from "@/components/feed-layout"

export default async function AllArticlesPage() {
  const articles = await getArticles({})

  return (
    <FeedLayout
      title="All Articles"
      articles={articles}
      emptyMessage="No articles yet"
      emptyAction="Add some feeds to get started"
    />
  )
}
