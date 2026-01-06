"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { RssIcon, PlusIcon } from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarGroupAction,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from "@/components/ui/sidebar"
import { FeedContextMenu } from "@/components/feed-context-menu"
import { AddFeedDialog } from "@/components/add-feed-dialog"
import { useSidebarDrag } from "@/components/sidebar-drag-context"
import type { FeedWithCount } from "@/lib/db/queries/feeds"

interface SidebarFeedsProps {
  feeds: FeedWithCount[]
}

export function SidebarFeeds({ feeds }: SidebarFeedsProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [addFeedOpen, setAddFeedOpen] = React.useState(false)
  const { startDrag, endDrag } = useSidebarDrag()

  const handleRefresh = () => {
    router.refresh()
  }

  const handleFeedAdded = (feed: { id: number; title: string }) => {
    router.refresh()
    setAddFeedOpen(false)
  }

  const handleDragStart = (e: React.DragEvent, feed: FeedWithCount) => {
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", feed.id.toString())
    startDrag(feed)
  }

  const handleDragEnd = () => {
    endDrag()
  }

  const feedsLabel = (
    <SidebarGroupLabel>
      Feeds
      <SidebarGroupAction onClick={() => setAddFeedOpen(true)} title="Add feed">
        <PlusIcon className="size-4" />
      </SidebarGroupAction>
    </SidebarGroupLabel>
  )

  if (feeds.length === 0) {
    return (
      <>
        <SidebarGroup>
          {feedsLabel}
          <SidebarGroupContent>
            <div className="px-2 py-1 text-xs text-muted-foreground">
              No feeds yet
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
        <AddFeedDialog
          open={addFeedOpen}
          onOpenChange={setAddFeedOpen}
          onFeedAdded={handleFeedAdded}
        />
      </>
    )
  }

  return (
    <>
      <SidebarGroup>
        {feedsLabel}
        <SidebarGroupContent>
          <SidebarMenu>
            {feeds.map((feed) => (
              <SidebarMenuItem key={feed.id}>
                <FeedContextMenu feed={feed} onRefresh={handleRefresh}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === `/feed/${feed.id}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, feed)}
                    onDragEnd={handleDragEnd}
                  >
                    <Link href={`/feed/${feed.id}`}>
                      {feed.faviconUrl ? (
                        <img
                          src={feed.faviconUrl}
                          alt=""
                          className="h-4 w-4 rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = "none"
                          }}
                        />
                      ) : (
                        <RssIcon className="h-4 w-4" />
                      )}
                      <span className="truncate">{feed.title}</span>
                      {feed.unreadCount > 0 && (
                        <SidebarMenuBadge>{feed.unreadCount}</SidebarMenuBadge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </FeedContextMenu>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      <AddFeedDialog
        open={addFeedOpen}
        onOpenChange={setAddFeedOpen}
        onFeedAdded={handleFeedAdded}
      />
    </>
  )
}
