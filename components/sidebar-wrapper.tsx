"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SidebarProvider, SidebarInset, useSidebar } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { CommandPalette } from "@/components/command-palette"
import { AddFeedDialog } from "@/components/add-feed-dialog"
import { ShortcutsDialog } from "@/components/shortcuts-dialog"
import { MobileHeader } from "@/components/mobile-header"
import { useGoShortcuts } from "@/hooks/use-go-shortcuts"
import { useGlobalShortcuts } from "@/hooks/use-global-shortcuts"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import type { FolderWithFeeds, FeedWithCount } from "@/lib/db/queries/feeds"

interface SidebarWrapperProps {
  folders: FolderWithFeeds[]
  uncategorizedFeeds: FeedWithCount[]
  unreadCount: number
  starredCount: number
  readLaterCount: number
  children: React.ReactNode
}

function SidebarContent({
  folders,
  uncategorizedFeeds,
  unreadCount,
  starredCount,
  readLaterCount,
  children,
}: SidebarWrapperProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpenMobile, isMobile } = useSidebar()
  const [addFeedOpen, setAddFeedOpen] = React.useState(false)
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  // Close mobile sidebar on navigation
  React.useEffect(() => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }, [pathname, isMobile, setOpenMobile])

  const handleRefreshAllFeeds = React.useCallback(async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    toast.loading("Refreshing all feeds...", { id: "refresh-all" })

    try {
      const response = await fetch("/api/feeds/refresh-all", { method: "POST" })
      const data = await response.json()

      if (response.ok) {
        toast.success(
          `Refreshed ${data.feedsRefreshed} feeds, ${data.totalNewArticles} new articles`,
          { id: "refresh-all" }
        )
        router.refresh()
      } else {
        toast.error(data.error || "Failed to refresh feeds", { id: "refresh-all" })
      }
    } catch {
      toast.error("Failed to refresh feeds", { id: "refresh-all" })
    } finally {
      setIsRefreshing(false)
    }
  }, [isRefreshing, router])

  useGoShortcuts()
  useGlobalShortcuts({
    onAddFeed: () => setAddFeedOpen(true),
    onShowHelp: () => setShortcutsOpen(true),
    onRefreshAllFeeds: handleRefreshAllFeeds,
  })

  const allFeeds = React.useMemo(() => {
    const folderFeeds = folders.flatMap((f) => f.feeds)
    return [...folderFeeds, ...uncategorizedFeeds].map((feed) => ({
      id: feed.id,
      title: feed.title,
      faviconUrl: feed.faviconUrl,
      unreadCount: feed.unreadCount,
    }))
  }, [folders, uncategorizedFeeds])

  const folderList = folders.map((f) => ({ id: f.folder.id, name: f.folder.name }))

  return (
    <>
      <AppSidebar
        folders={folders}
        uncategorizedFeeds={uncategorizedFeeds}
        unreadCount={unreadCount}
        starredCount={starredCount}
        readLaterCount={readLaterCount}
      />
      <SidebarInset>
        <MobileHeader />
        <div className="flex-1 min-h-0">
          {children}
        </div>
      </SidebarInset>
      <CommandPalette feeds={allFeeds} />
      <AddFeedDialog
        folders={folderList}
        open={addFeedOpen}
        onOpenChange={setAddFeedOpen}
      />
      <ShortcutsDialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
      />
    </>
  )
}

export function SidebarWrapper(props: SidebarWrapperProps) {
  return (
    <SidebarProvider>
      <SidebarContent {...props} />
    </SidebarProvider>
  )
}
