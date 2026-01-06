import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "Inbox",
}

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
