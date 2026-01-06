import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { getUserPrefs } from "@/lib/db/queries/user-prefs"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "Inbox",
}

export default async function InboxPage() {
  const prefs = await getUserPrefs()
  const articles = await getArticles({ isRead: false, hideShorts: prefs.hideShorts })

  return (
    <FeedPageClient
      title="Inbox"
      articles={articles}
      emptyMessage="No unread articles"
      emptyAction="All caught up!"
    />
  )
}
