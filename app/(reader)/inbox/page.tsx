import { getArticles } from "@/lib/db/queries/articles"
import { FeedLayout } from "@/components/feed-layout"

export default async function InboxPage() {
  const articles = await getArticles({ isRead: false })

  return (
    <FeedLayout
      title="Inbox"
      articles={articles}
      emptyMessage="No unread articles"
      emptyAction="All caught up!"
    />
  )
}
