"use client"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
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
    </SidebarProvider>
  )
}
