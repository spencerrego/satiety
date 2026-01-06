"use client"

import * as React from "react"

interface UseGlobalShortcutsOptions {
  onAddFeed?: () => void
  onShowHelp?: () => void
  onRefreshAllFeeds?: () => void
}

export function useGlobalShortcuts({ onAddFeed, onShowHelp, onRefreshAllFeeds }: UseGlobalShortcutsOptions = {}) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInputFocused =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable

      if (isInputFocused) return

      // Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows/Linux) to refresh all feeds
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "r") {
        e.preventDefault()
        onRefreshAllFeeds?.()
        return
      }

      switch (e.key) {
        case "n":
          e.preventDefault()
          onAddFeed?.()
          break

        case "?":
          e.preventDefault()
          onShowHelp?.()
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onAddFeed, onShowHelp, onRefreshAllFeeds])
}
