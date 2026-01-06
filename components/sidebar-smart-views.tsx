"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  InboxIcon,
  ListIcon,
  StarIcon,
  BookmarkIcon,
} from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from "@/components/ui/sidebar"

interface SmartViewsProps {
  unreadCount: number
  starredCount: number
  readLaterCount: number
}

export function SidebarSmartViews({
  unreadCount,
  starredCount,
  readLaterCount,
}: SmartViewsProps) {
  const pathname = usePathname()

  const smartViews = [
    { name: "Inbox", href: "/inbox", icon: InboxIcon, count: unreadCount },
    { name: "All Articles", href: "/all", icon: ListIcon, count: null },
    { name: "Starred", href: "/starred", icon: StarIcon, count: starredCount || null },
    { name: "Read Later", href: "/read-later", icon: BookmarkIcon, count: readLaterCount || null },
  ]

  return (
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
                  {item.count !== null && item.count > 0 && (
                    <SidebarMenuBadge>{item.count}</SidebarMenuBadge>
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
