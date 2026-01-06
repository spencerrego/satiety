"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { FeedLayout } from "@/components/feed-layout"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface FeedPageClientProps {
  title: string
  articles: ArticleWithFeed[]
  showRefresh?: boolean
  feedId?: number
  folderId?: number
  emptyMessage?: string
  emptyAction?: React.ReactNode
}

export function FeedPageClient({
  title,
  articles,
  showRefresh = false,
  feedId,
  folderId,
  emptyMessage,
  emptyAction,
}: FeedPageClientProps) {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isMarkingRead, setIsMarkingRead] = React.useState(false)

  const handleRefresh = React.useCallback(async () => {
    if (!feedId) return
    setIsRefreshing(true)
    try {
      const response = await fetch(`/api/feeds/${feedId}/refresh`, {
        method: "POST",
      })
      if (response.ok) {
        const data = await response.json()
        toast.success(`${data.newArticles} new articles fetched`)
        router.refresh()
      } else {
        toast.error("Failed to refresh feed")
      }
    } catch (error) {
      console.error("Failed to refresh:", error)
      toast.error("Failed to refresh feed")
    } finally {
      setIsRefreshing(false)
    }
  }, [feedId, router])

  const handleMarkAllRead = React.useCallback(async () => {
    setIsMarkingRead(true)
    try {
      const body: { feedId?: number; folderId?: number } = {}
      if (feedId) body.feedId = feedId
      if (folderId) body.folderId = folderId

      const response = await fetch("/api/articles/mark-all-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (response.ok) {
        toast.success("All articles marked as read")
        router.refresh()
      } else {
        toast.error("Failed to mark all as read")
      }
    } catch (error) {
      console.error("Failed to mark all as read:", error)
      toast.error("Failed to mark all as read")
    } finally {
      setIsMarkingRead(false)
    }
  }, [feedId, folderId, router])

  return (
    <FeedLayout
      title={title}
      articles={articles}
      showRefresh={showRefresh}
      onRefresh={showRefresh ? handleRefresh : undefined}
      onMarkAllRead={handleMarkAllRead}
      isRefreshing={isRefreshing}
      emptyMessage={emptyMessage}
      emptyAction={emptyAction}
    />
  )
}
