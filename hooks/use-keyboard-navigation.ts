"use client"

import * as React from "react"

interface UseKeyboardNavigationOptions<T> {
  items: T[]
  selectedIndex: number
  onSelect: (index: number) => void
  onOpen?: (item: T) => void
  onClose?: () => void
  enabled?: boolean
}

export function useKeyboardNavigation<T>({
  items,
  selectedIndex,
  onSelect,
  onOpen,
  onClose,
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
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [enabled, items, selectedIndex, onSelect, onOpen, onClose])

  const scrollToSelected = React.useCallback((element: HTMLElement | null) => {
    element?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [])

  return { scrollToSelected }
}
