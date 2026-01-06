"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

const GO_SHORTCUTS: Record<string, string> = {
  i: "/inbox",
  a: "/all",
  s: "/starred",
  l: "/read-later",
}

const TIMEOUT_MS = 500

export function useGoShortcuts() {
  const router = useRouter()
  const [pendingG, setPendingG] = React.useState(false)
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInputFocused =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable

      if (isInputFocused) return

      if (e.key === "g" && !pendingG) {
        e.preventDefault()
        setPendingG(true)
        timeoutRef.current = setTimeout(() => {
          setPendingG(false)
        }, TIMEOUT_MS)
        return
      }

      if (pendingG) {
        e.preventDefault()
        const route = GO_SHORTCUTS[e.key]
        if (route) {
          router.push(route)
        }
        setPendingG(false)
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
          timeoutRef.current = null
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [pendingG, router])

  return { pendingG }
}
