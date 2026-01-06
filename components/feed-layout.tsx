"use client"

import * as React from "react"
import { InboxIcon } from "lucide-react"
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"
import { ArticleList } from "@/components/article-list"
import { ArticleListHeader } from "@/components/article-list-header"
import { ArticleListSkeleton } from "@/components/article-list-skeleton"
import { ArticleReader } from "@/components/article-reader"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

const PANEL_STORAGE_KEY = "satiety-panel-sizes"

interface FeedLayoutProps {
  title: string
  articles: ArticleWithFeed[]
  isLoading?: boolean
  showRefresh?: boolean
  onRefresh?: () => void
  onMarkAllRead?: () => void
  isRefreshing?: boolean
  emptyMessage?: string
  emptyAction?: React.ReactNode
}

export function FeedLayout({
  title,
  articles,
  isLoading = false,
  showRefresh = false,
  onRefresh,
  onMarkAllRead,
  isRefreshing = false,
  emptyMessage,
  emptyAction,
}: FeedLayoutProps) {
  const [selectedArticle, setSelectedArticle] = React.useState<ArticleWithFeed | null>(null)
  const [isExtracting, setIsExtracting] = React.useState(false)

  const handleArticleSelect = React.useCallback(async (article: ArticleWithFeed) => {
    setSelectedArticle(article)

    if (!article.isRead) {
      try {
        await fetch(`/api/articles/${article.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isRead: true }),
        })
        setSelectedArticle((prev) =>
          prev ? { ...prev, isRead: true, readAt: new Date() } : null
        )
      } catch (error) {
        console.error("Failed to mark as read:", error)
      }
    }
  }, [])

  const handleToggleStar = React.useCallback(async () => {
    if (!selectedArticle) return

    try {
      await fetch(`/api/articles/${selectedArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isStarred: !selectedArticle.isStarred }),
      })
      setSelectedArticle((prev) =>
        prev ? { ...prev, isStarred: !prev.isStarred } : null
      )
    } catch (error) {
      console.error("Failed to toggle star:", error)
    }
  }, [selectedArticle])

  const handleToggleReadLater = React.useCallback(async () => {
    if (!selectedArticle) return

    try {
      await fetch(`/api/articles/${selectedArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isReadLater: !selectedArticle.isReadLater }),
      })
      setSelectedArticle((prev) =>
        prev ? { ...prev, isReadLater: !prev.isReadLater } : null
      )
    } catch (error) {
      console.error("Failed to toggle read later:", error)
    }
  }, [selectedArticle])

  const handleOpenOriginal = React.useCallback(() => {
    if (selectedArticle?.url) {
      window.open(selectedArticle.url, "_blank", "noopener,noreferrer")
    }
  }, [selectedArticle])

  const handleExtractContent = React.useCallback(async () => {
    if (!selectedArticle) return

    setIsExtracting(true)
    try {
      const response = await fetch(`/api/articles/${selectedArticle.id}/extract`, {
        method: "POST",
      })
      if (response.ok) {
        const updatedArticle = await response.json()
        setSelectedArticle((prev) =>
          prev ? { ...prev, content: updatedArticle.content } : null
        )
      }
    } catch (error) {
      console.error("Failed to extract content:", error)
    } finally {
      setIsExtracting(false)
    }
  }, [selectedArticle])

  const unreadCount = articles.filter((a) => !a.isRead).length

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      id={PANEL_STORAGE_KEY}
      className="h-full"
    >
      <ResizablePanel defaultSize={40} minSize={25} maxSize={60}>
        <div className="flex flex-col h-full">
          <ArticleListHeader
            title={title}
            count={unreadCount}
            showRefresh={showRefresh}
            onRefresh={onRefresh}
            onMarkAllRead={onMarkAllRead}
            isRefreshing={isRefreshing}
          />
          {isLoading ? (
            <ArticleListSkeleton />
          ) : (
            <ArticleList
              articles={articles}
              selectedId={selectedArticle?.id}
              onSelect={handleArticleSelect}
              emptyMessage={emptyMessage}
              emptyAction={emptyAction}
            />
          )}
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle />

      <ResizablePanel defaultSize={60}>
        {selectedArticle ? (
          <ArticleReader
            article={selectedArticle}
            onToggleStar={handleToggleStar}
            onToggleReadLater={handleToggleReadLater}
            onOpenOriginal={handleOpenOriginal}
            onExtractContent={handleExtractContent}
            isExtracting={isExtracting}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <InboxIcon className="size-12 mb-4 opacity-50" />
            <p>Select an article to read</p>
          </div>
        )}
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
