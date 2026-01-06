"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { RssIcon } from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from "@/components/ui/sidebar"
import { FeedContextMenu } from "@/components/feed-context-menu"
import type { FeedWithCount } from "@/lib/db/queries/feeds"

interface SidebarFeedsProps {
  feeds: FeedWithCount[]
}

export function SidebarFeeds({ feeds }: SidebarFeedsProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleRefresh = () => {
    router.refresh()
  }

  if (feeds.length === 0) {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Feeds</SidebarGroupLabel>
        <SidebarGroupContent>
          <div className="px-2 py-1 text-xs text-muted-foreground">
            No feeds yet
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Feeds</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {feeds.map((feed) => (
            <SidebarMenuItem key={feed.id}>
              <FeedContextMenu feed={feed} onRefresh={handleRefresh}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === `/feed/${feed.id}`}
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
  )
}
