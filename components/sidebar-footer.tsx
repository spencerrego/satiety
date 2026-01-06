"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PlusIcon, SettingsIcon } from "lucide-react"

import { SidebarFooter as SidebarFooterBase } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { AddFeedDialog } from "@/components/add-feed-dialog"

export function SidebarFooterComponent() {
  const router = useRouter()

  const handleFeedAdded = React.useCallback(
    (feed: { id: number; title: string }) => {
      router.refresh()
    },
    [router]
  )

  return (
    <SidebarFooterBase className="border-t border-border">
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
    </SidebarFooterBase>
  )
}
