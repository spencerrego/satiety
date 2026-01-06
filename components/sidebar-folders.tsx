"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { FolderIcon, ChevronRightIcon, RssIcon } from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { FeedContextMenu } from "@/components/feed-context-menu"
import type { FolderWithFeeds } from "@/lib/db/queries/feeds"

interface SidebarFoldersProps {
  folders: FolderWithFeeds[]
}

export function SidebarFolders({ folders }: SidebarFoldersProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleRefresh = () => {
    router.refresh()
  }

  if (folders.length === 0) {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Folders</SidebarGroupLabel>
        <SidebarGroupContent>
          <div className="px-2 py-1 text-xs text-muted-foreground">
            No folders yet
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
    )
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Folders</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {folders.map(({ folder, feeds, unreadCount }) => (
            <Collapsible key={folder.id} asChild defaultOpen className="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    isActive={pathname === `/folder/${folder.id}`}
                    tooltip={folder.name}
                  >
                    <FolderIcon className="h-4 w-4" />
                    <span>{folder.name}</span>
                    {unreadCount > 0 && (
                      <SidebarMenuBadge>{unreadCount}</SidebarMenuBadge>
                    )}
                    <ChevronRightIcon className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {feeds.map((feed) => (
                      <SidebarMenuSubItem key={feed.id}>
                        <FeedContextMenu feed={feed} onRefresh={handleRefresh}>
                          <SidebarMenuSubButton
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
                                <span className="ml-auto text-xs text-muted-foreground">
                                  {feed.unreadCount}
                                </span>
                              )}
                            </Link>
                          </SidebarMenuSubButton>
                        </FeedContextMenu>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
