"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  InboxIcon,
  ListIcon,
  StarIcon,
  BookmarkIcon,
  PlusIcon,
  SettingsIcon,
  SearchIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { AddFeedDialog } from "@/components/add-feed-dialog"

const smartViews = [
  { name: "Inbox", href: "/inbox", icon: InboxIcon },
  { name: "All Articles", href: "/all", icon: ListIcon },
  { name: "Starred", href: "/starred", icon: StarIcon },
  { name: "Read Later", href: "/read-later", icon: BookmarkIcon },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleFeedAdded = React.useCallback((feed: { id: number; title: string }) => {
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

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Views</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {smartViews.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Folders</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-2 py-1 text-xs text-muted-foreground">
              No folders yet
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Feeds</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-2 py-1 text-xs text-muted-foreground">
              No feeds yet
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <div className="flex gap-2 p-2">
          <AddFeedDialog
            onFeedAdded={handleFeedAdded}
            trigger={
              <Button variant="outline" size="sm" className="flex-1 gap-2">
                <PlusIcon className="h-4 w-4" />
                Add Feed
              </Button>
            }
          />
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <SettingsIcon className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
