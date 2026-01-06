import { getArticles } from "@/lib/db/queries/articles"
import { FeedPageClient } from "@/components/feed-page-client"

export default async function InboxPage() {
  const articles = await getArticles({ isRead: false })

  return (
    <FeedPageClient
      title="Inbox"
      articles={articles}
      emptyMessage="No unread articles"
      emptyAction="All caught up!"
    />
  )
}
