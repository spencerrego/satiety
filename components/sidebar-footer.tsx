"use client"

import Link from "next/link"
import { SettingsIcon } from "lucide-react"

import { SidebarFooter as SidebarFooterBase } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function SidebarFooterComponent() {
  return (
    <SidebarFooterBase className="border-t border-border">
      <div className="flex justify-end p-2">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/settings">
            <SettingsIcon className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </SidebarFooterBase>
  )
}
