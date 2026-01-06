import { getFeedsWithCounts } from "@/lib/db/queries/feeds"
import { getArticleCounts } from "@/lib/db/queries/articles"
import { SidebarWrapper } from "@/components/sidebar-wrapper"

export default async function ReaderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [feedsData, counts] = await Promise.all([
    getFeedsWithCounts(),
    getArticleCounts(),
  ])

  return (
    <SidebarWrapper
      folders={feedsData.folders}
      uncategorizedFeeds={feedsData.uncategorized}
      unreadCount={counts.unread}
      starredCount={counts.starred}
      readLaterCount={counts.readLater}
    >
      {children}
    </SidebarWrapper>
  )
}
