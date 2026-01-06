"use client"

import * as React from "react"
import type { FeedWithCount } from "@/lib/db/queries/feeds"

interface DragState {
  draggingFeed: FeedWithCount | null
  dropTargetFolderId: number | null
}

interface SidebarDragContextValue {
  dragState: DragState
  startDrag: (feed: FeedWithCount) => void
  endDrag: () => void
  setDropTarget: (folderId: number | null) => void
  handleDrop: (folderId: number) => Promise<void>
}

const SidebarDragContext = React.createContext<SidebarDragContextValue | null>(null)

interface SidebarDragProviderProps {
  children: React.ReactNode
  onFeedMoved?: () => void
}

export function SidebarDragProvider({ children, onFeedMoved }: SidebarDragProviderProps) {
  const [dragState, setDragState] = React.useState<DragState>({
    draggingFeed: null,
    dropTargetFolderId: null,
  })

  const startDrag = React.useCallback((feed: FeedWithCount) => {
    setDragState({ draggingFeed: feed, dropTargetFolderId: null })
  }, [])

  const endDrag = React.useCallback(() => {
    setDragState({ draggingFeed: null, dropTargetFolderId: null })
  }, [])

  const setDropTarget = React.useCallback((folderId: number | null) => {
    setDragState((prev) => ({ ...prev, dropTargetFolderId: folderId }))
  }, [])

  const handleDrop = React.useCallback(async (folderId: number) => {
    const feed = dragState.draggingFeed
    if (!feed) return

    // Don't do anything if dropping on the same folder
    if (feed.folderId === folderId) {
      endDrag()
      return
    }

    try {
      const response = await fetch(`/api/feeds/${feed.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      })

      if (!response.ok) {
        throw new Error("Failed to move feed")
      }

      onFeedMoved?.()
    } catch (error) {
      console.error("Error moving feed to folder:", error)
    } finally {
      endDrag()
    }
  }, [dragState.draggingFeed, endDrag, onFeedMoved])

  const value = React.useMemo(
    () => ({ dragState, startDrag, endDrag, setDropTarget, handleDrop }),
    [dragState, startDrag, endDrag, setDropTarget, handleDrop]
  )

  return (
    <SidebarDragContext.Provider value={value}>
      {children}
    </SidebarDragContext.Provider>
  )
}

export function useSidebarDrag() {
  const context = React.useContext(SidebarDragContext)
  if (!context) {
    throw new Error("useSidebarDrag must be used within a SidebarDragProvider")
  }
  return context
}
