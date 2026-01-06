"use client"

import * as React from "react"
import { MenuIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"

export function MobileHeader() {
  const { setOpenMobile } = useSidebar()

  return (
    <header className="flex md:hidden items-center gap-2 px-4 py-2 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpenMobile(true)}
        aria-label="Open menu"
      >
        <MenuIcon className="size-5" />
      </Button>
      <span className="font-semibold">Satiety</span>
    </header>
  )
}
