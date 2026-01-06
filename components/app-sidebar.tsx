"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="h-14 border-b border-border flex items-center px-4">
        <span className="font-semibold text-lg">Satiety</span>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <div className="text-sm text-muted-foreground p-2">
          Sidebar content will be added in F010
        </div>
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-2">
        <div className="text-xs text-muted-foreground">Footer</div>
      </SidebarFooter>
    </Sidebar>
  )
}
