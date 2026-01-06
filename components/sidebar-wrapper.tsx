"use client"

import * as React from "react"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { CommandPalette } from "@/components/command-palette"
import { useGoShortcuts } from "@/hooks/use-go-shortcuts"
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
  useGoShortcuts()

  const allFeeds = React.useMemo(() => {
    const folderFeeds = folders.flatMap((f) => f.feeds)
    return [...folderFeeds, ...uncategorizedFeeds].map((feed) => ({
      id: feed.id,
      title: feed.title,
      faviconUrl: feed.faviconUrl,
      unreadCount: feed.unreadCount,
    }))
  }, [folders, uncategorizedFeeds])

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
    </SidebarProvider>
  )
}
