"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { FolderIcon, ChevronRightIcon, RssIcon, PlusIcon } from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarGroupAction,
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
import { FolderContextMenu } from "@/components/folder-context-menu"
import { FolderDialog } from "@/components/folder-dialog"
import type { FolderWithFeeds } from "@/lib/db/queries/feeds"

interface SidebarFoldersProps {
  folders: FolderWithFeeds[]
}

export function SidebarFolders({ folders }: SidebarFoldersProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [folderDialogOpen, setFolderDialogOpen] = React.useState(false)
  const [editingFolder, setEditingFolder] = React.useState<{ id: number; name: string } | null>(null)

  const handleRefresh = () => {
    router.refresh()
  }

  const handleEditFolder = (folder: { id: number; name: string }) => {
    setEditingFolder(folder)
    setFolderDialogOpen(true)
  }

  const handleNewFolder = () => {
    setEditingFolder(null)
    setFolderDialogOpen(true)
  }

  const handleDialogClose = () => {
    setFolderDialogOpen(false)
    setEditingFolder(null)
  }

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>
          Folders
          <SidebarGroupAction onClick={handleNewFolder} title="New folder">
            <PlusIcon className="size-4" />
          </SidebarGroupAction>
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {folders.length === 0 ? (
            <div className="px-2 py-1 text-xs text-muted-foreground">
              No folders yet
            </div>
          ) : (
            <SidebarMenu>
              {folders.map(({ folder, feeds, unreadCount }) => (
                <Collapsible key={folder.id} asChild defaultOpen className="group/collapsible">
                  <SidebarMenuItem>
                    <FolderContextMenu
                      folder={folder}
                      feedCount={feeds.length}
                      onEdit={handleEditFolder}
                    >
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
                    </FolderContextMenu>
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
          )}
        </SidebarGroupContent>
      </SidebarGroup>

      <FolderDialog
        open={folderDialogOpen}
        onOpenChange={handleDialogClose}
        folder={editingFolder}
      />
    </>
  )
}
