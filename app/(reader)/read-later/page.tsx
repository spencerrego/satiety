import { getArticles } from "@/lib/db/queries/articles"
import { FeedLayout } from "@/components/feed-layout"

export default async function ReadLaterPage() {
  const articles = await getArticles({ isReadLater: true })

  return (
    <FeedLayout
      title="Read Later"
      articles={articles}
      emptyMessage="No articles saved for later"
      emptyAction="Save articles to read them later"
    />
  )
}
