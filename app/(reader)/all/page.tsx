import type { Metadata } from "next"
import { getArticles } from "@/lib/db/queries/articles"
import { getUserPrefs } from "@/lib/db/queries/user-prefs"
import { FeedPageClient } from "@/components/feed-page-client"

export const metadata: Metadata = {
  title: "All Articles",
}

export default async function AllArticlesPage() {
  const prefs = await getUserPrefs()
  const articles = await getArticles({ hideShorts: prefs.hideShorts })

  return (
    <FeedPageClient
      title="All Articles"
      articles={articles}
      emptyMessage="No articles yet"
      emptyAction="Add some feeds to get started"
    />
  )
}
