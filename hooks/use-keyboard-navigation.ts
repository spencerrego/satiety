"use client"

import * as React from "react"

interface UseKeyboardNavigationOptions<T> {
  items: T[]
  selectedIndex: number
  onSelect: (index: number) => void
  onOpen?: (item: T) => void
  onClose?: () => void
  onToggleStar?: (item: T) => void
  onToggleRead?: (item: T) => void
  onToggleReadLater?: (item: T) => void
  onOpenOriginal?: (item: T) => void
  onExtractContent?: (item: T) => void
  onToggleFullscreen?: () => void
  onRefresh?: () => void
  onMarkAllRead?: () => void
  enabled?: boolean
}

export function useKeyboardNavigation<T>({
  items,
  selectedIndex,
  onSelect,
  onOpen,
  onClose,
  onToggleStar,
  onToggleRead,
  onToggleReadLater,
  onOpenOriginal,
  onExtractContent,
  onToggleFullscreen,
  onRefresh,
  onMarkAllRead,
  enabled = true,
}: UseKeyboardNavigationOptions<T>) {
  React.useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInputFocused =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable

      if (isInputFocused) return

      switch (e.key) {
        case "j":
        case "ArrowDown":
          e.preventDefault()
          if (selectedIndex < items.length - 1) {
            onSelect(selectedIndex + 1)
          }
          break

        case "k":
        case "ArrowUp":
          e.preventDefault()
          if (selectedIndex > 0) {
            onSelect(selectedIndex - 1)
          }
          break

        case "Enter":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onOpen) {
            onOpen(items[selectedIndex])
          }
          break

        case "Escape":
          e.preventDefault()
          onClose?.()
          break

        case "s":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onToggleStar) {
            onToggleStar(items[selectedIndex])
          }
          break

        case "m":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onToggleRead) {
            onToggleRead(items[selectedIndex])
          }
          break

        case "b":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onToggleReadLater) {
            onToggleReadLater(items[selectedIndex])
          }
          break

        case "v":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onOpenOriginal) {
            onOpenOriginal(items[selectedIndex])
          }
          break

        case "e":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onExtractContent) {
            onExtractContent(items[selectedIndex])
          }
          break

        case "f":
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < items.length && onToggleFullscreen) {
            onToggleFullscreen()
          }
          break

        case "r":
          e.preventDefault()
          onRefresh?.()
          break

        case "A":
          if (e.shiftKey) {
            e.preventDefault()
            onMarkAllRead?.()
          }
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [enabled, items, selectedIndex, onSelect, onOpen, onClose, onToggleStar, onToggleRead, onToggleReadLater, onOpenOriginal, onExtractContent, onToggleFullscreen, onRefresh, onMarkAllRead])

  const scrollToSelected = React.useCallback((element: HTMLElement | null) => {
    element?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [])

  return { scrollToSelected }
}
