"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { SearchIcon } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { SidebarSmartViews } from "@/components/sidebar-smart-views"
import { SidebarFolders } from "@/components/sidebar-folders"
import { SidebarFeeds } from "@/components/sidebar-feeds"
import { SidebarFooterComponent } from "@/components/sidebar-footer"
import { SidebarDragProvider } from "@/components/sidebar-drag-context"
import type { FolderWithFeeds, FeedWithCount } from "@/lib/db/queries/feeds"

interface AppSidebarProps {
  folders: FolderWithFeeds[]
  uncategorizedFeeds: FeedWithCount[]
  unreadCount: number
  starredCount: number
  readLaterCount: number
}

export function AppSidebar({
  folders,
  uncategorizedFeeds,
  unreadCount,
  starredCount,
  readLaterCount,
}: AppSidebarProps) {
  const router = useRouter()

  const handleFeedMoved = React.useCallback(() => {
    router.refresh()
  }, [router])

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-border">
        <div className="flex items-center gap-2 px-2 py-2">
          <Button variant="outline" size="sm" className="flex-1 justify-start gap-2">
            <SearchIcon className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Search...</span>
            <kbd className="ml-auto pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>
      </SidebarHeader>

      <SidebarDragProvider onFeedMoved={handleFeedMoved}>
        <SidebarContent>
          <SidebarSmartViews
            unreadCount={unreadCount}
            starredCount={starredCount}
            readLaterCount={readLaterCount}
          />
          <SidebarFolders folders={folders} />
          <SidebarFeeds feeds={uncategorizedFeeds} />
        </SidebarContent>
      </SidebarDragProvider>

      <SidebarFooterComponent />
    </Sidebar>
  )
}
