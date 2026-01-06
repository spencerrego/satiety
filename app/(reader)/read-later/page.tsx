import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { getUserPrefs } from "@/lib/db/queries/user-prefs"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "Read Later",
}

export default async function ReadLaterPage() {
  const prefs = await getUserPrefs()
  const articles = await getArticles({ isReadLater: true, hideShorts: prefs.hideShorts })

  return (
    <FeedPageClient
      title="Read Later"
      articles={articles}
      emptyMessage="No articles saved for later"
      emptyAction="Save articles to read them later"
    />
  )
}
