"use client"

import * as React from "react"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { CommandPalette } from "@/components/command-palette"
import { AddFeedDialog } from "@/components/add-feed-dialog"
import { ShortcutsDialog } from "@/components/shortcuts-dialog"
import { useGoShortcuts } from "@/hooks/use-go-shortcuts"
import { useGlobalShortcuts } from "@/hooks/use-global-shortcuts"
import type { FolderWithFeeds, FeedWithCount } from "@/lib/db/queries/feeds"

interface SidebarWrapperProps {
  folders: FolderWithFeeds[]
  uncategorizedFeeds: FeedWithCount[]
  unreadCount: number
  starredCount: number
  readLaterCount: number
  children: React.ReactNode
}

export function SidebarWrapper({
  folders,
  uncategorizedFeeds,
  unreadCount,
  starredCount,
  readLaterCount,
  children,
}: SidebarWrapperProps) {
  const [addFeedOpen, setAddFeedOpen] = React.useState(false)
  const [shortcutsOpen, setShortcutsOpen] = React.useState(false)

  useGoShortcuts()
  useGlobalShortcuts({
    onAddFeed: () => setAddFeedOpen(true),
    onShowHelp: () => setShortcutsOpen(true),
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
    <SidebarProvider>
      <AppSidebar
        folders={folders}
        uncategorizedFeeds={uncategorizedFeeds}
        unreadCount={unreadCount}
        starredCount={starredCount}
        readLaterCount={readLaterCount}
      />
      <SidebarInset>{children}</SidebarInset>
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
    </SidebarProvider>
  )
}
