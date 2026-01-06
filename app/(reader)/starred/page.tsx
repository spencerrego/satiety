import { getArticles } from "@/lib/db/queries/articles"
import { FeedLayout } from "@/components/feed-layout"

export default async function StarredPage() {
  const articles = await getArticles({ isStarred: true })

  return (
    <FeedLayout
      title="Starred"
      articles={articles}
      emptyMessage="No starred articles"
      emptyAction="Star articles to save them here"
    />
  )
}
