"use client"

import * as React from "react"
import { InboxIcon } from "lucide-react"
import { toast } from "sonner"
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable"
import { ArticleList } from "@/components/article-list"
import { ArticleListHeader } from "@/components/article-list-header"
import { ArticleListSkeleton } from "@/components/article-list-skeleton"
import { ArticleReader } from "@/components/article-reader"
import { ArticleModal } from "@/components/article-modal"
import { useKeyboardNavigation } from "@/hooks/use-keyboard-navigation"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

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
  const [selectedIndex, setSelectedIndex] = React.useState(-1)
  const [isExtracting, setIsExtracting] = React.useState(false)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const articleRefs = React.useRef<Map<number, HTMLDivElement>>(new Map())

  const handleArticleSelect = React.useCallback(async (article: ArticleWithFeed) => {
    setSelectedArticle(article)
    const index = articles.findIndex((a) => a.id === article.id)
    setSelectedIndex(index)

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
  }, [articles])

  const handleIndexSelect = React.useCallback((index: number) => {
    setSelectedIndex(index)
    const article = articles[index]
    if (article) {
      const ref = articleRefs.current.get(article.id)
      ref?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    }
  }, [articles])

  const handleOpen = React.useCallback((article: ArticleWithFeed) => {
    handleArticleSelect(article)
  }, [handleArticleSelect])

  const handleClose = React.useCallback(() => {
    setSelectedArticle(null)
    setIsFullscreen(false)
  }, [])

  const handleToggleStar = React.useCallback(async (article?: ArticleWithFeed) => {
    const targetArticle = article || selectedArticle
    if (!targetArticle) return

    const newStarred = !targetArticle.isStarred
    const updateSelectedIfMatches = (starred: boolean) => {
      if (targetArticle.id === selectedArticle?.id) {
        setSelectedArticle((prev) => prev ? { ...prev, isStarred: starred } : null)
      }
    }

    updateSelectedIfMatches(newStarred)

    try {
      await fetch(`/api/articles/${targetArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isStarred: newStarred }),
      })
      toast.success(newStarred ? "Article starred" : "Article unstarred")
    } catch (error) {
      console.error("Failed to toggle star:", error)
      updateSelectedIfMatches(!newStarred)
      toast.error("Failed to update article")
    }
  }, [selectedArticle])

  const handleToggleRead = React.useCallback(async (article?: ArticleWithFeed) => {
    const targetArticle = article || selectedArticle
    if (!targetArticle) return

    const newRead = !targetArticle.isRead
    const updateSelectedIfMatches = (isRead: boolean) => {
      if (targetArticle.id === selectedArticle?.id) {
        setSelectedArticle((prev) => prev ? { ...prev, isRead, readAt: isRead ? new Date() : null } : null)
      }
    }

    updateSelectedIfMatches(newRead)

    try {
      await fetch(`/api/articles/${targetArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: newRead }),
      })
      toast.success(newRead ? "Marked as read" : "Marked as unread")
    } catch (error) {
      console.error("Failed to toggle read:", error)
      updateSelectedIfMatches(!newRead)
      toast.error("Failed to update article")
    }
  }, [selectedArticle])

  const handleToggleReadLater = React.useCallback(async (article?: ArticleWithFeed) => {
    const targetArticle = article || selectedArticle
    if (!targetArticle) return

    const newReadLater = !targetArticle.isReadLater
    const updateSelectedIfMatches = (isReadLater: boolean) => {
      if (targetArticle.id === selectedArticle?.id) {
        setSelectedArticle((prev) => prev ? { ...prev, isReadLater } : null)
      }
    }

    updateSelectedIfMatches(newReadLater)

    try {
      await fetch(`/api/articles/${targetArticle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isReadLater: newReadLater }),
      })
      toast.success(newReadLater ? "Saved to Read Later" : "Removed from Read Later")
    } catch (error) {
      console.error("Failed to toggle read later:", error)
      updateSelectedIfMatches(!newReadLater)
      toast.error("Failed to update article")
    }
  }, [selectedArticle])

  const handleOpenOriginal = React.useCallback((article?: ArticleWithFeed) => {
    const targetArticle = article || selectedArticle
    if (targetArticle?.url) {
      window.open(targetArticle.url, "_blank", "noopener,noreferrer")
    }
  }, [selectedArticle])

  const handleExtractContent = React.useCallback(async (article?: ArticleWithFeed) => {
    const targetArticle = article || selectedArticle
    if (!targetArticle) return

    setIsExtracting(true)
    try {
      const response = await fetch(`/api/articles/${targetArticle.id}/extract`, {
        method: "POST",
      })
      if (response.ok) {
        const updatedArticle = await response.json()
        if (targetArticle.id === selectedArticle?.id) {
          setSelectedArticle((prev) =>
            prev ? { ...prev, content: updatedArticle.content } : null
          )
        }
        toast.success("Full content extracted")
      } else {
        toast.error("Failed to extract content")
      }
    } catch (error) {
      console.error("Failed to extract content:", error)
      toast.error("Failed to extract content")
    } finally {
      setIsExtracting(false)
    }
  }, [selectedArticle])

  const handleToggleFullscreen = React.useCallback(() => {
    if (selectedArticle) {
      setIsFullscreen((prev) => !prev)
    }
  }, [selectedArticle])

  useKeyboardNavigation({
    items: articles,
    selectedIndex,
    onSelect: handleIndexSelect,
    onOpen: handleOpen,
    onClose: handleClose,
    onToggleStar: handleToggleStar,
    onToggleRead: handleToggleRead,
    onToggleReadLater: handleToggleReadLater,
    onOpenOriginal: handleOpenOriginal,
    onExtractContent: handleExtractContent,
    onToggleFullscreen: handleToggleFullscreen,
    onRefresh,
    onMarkAllRead,
    enabled: !isLoading && articles.length > 0,
  })

  const setArticleRef = React.useCallback((id: number, ref: HTMLDivElement | null) => {
    if (ref) {
      articleRefs.current.set(id, ref)
    } else {
      articleRefs.current.delete(id)
    }
  }, [])

  const unreadCount = articles.filter((a) => !a.isRead).length

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-full"
    >
      <ResizablePanel id="article-list-panel-v2" defaultSize={40} minSize={15}>
        <div className="flex flex-col h-full overflow-hidden">
          <ArticleListHeader
            title={title}
            count={unreadCount}
            showRefresh={showRefresh}
            onRefresh={onRefresh}
            onMarkAllRead={onMarkAllRead}
            isRefreshing={isRefreshing}
          />
          <div className="flex-1 min-h-0">
            {isLoading ? (
              <ArticleListSkeleton />
            ) : (
              <ArticleList
                articles={articles}
                selectedId={selectedIndex >= 0 ? articles[selectedIndex]?.id : selectedArticle?.id}
                onSelect={handleArticleSelect}
                onToggleRead={handleToggleRead}
                onToggleStar={handleToggleStar}
                onToggleReadLater={handleToggleReadLater}
                onOpenOriginal={handleOpenOriginal}
                emptyMessage={emptyMessage}
                emptyAction={emptyAction}
                setArticleRef={setArticleRef}
              />
            )}
          </div>
        </div>
      </ResizablePanel>

      <ResizableHandle withHandle />

      <ResizablePanel id="article-reader-panel-v2" defaultSize={60} minSize={15}>
        <div className="h-full overflow-hidden">
          {selectedArticle && !isFullscreen ? (
            <ArticleReader
              article={selectedArticle}
              onToggleStar={handleToggleStar}
              onToggleReadLater={handleToggleReadLater}
              onExtractContent={handleExtractContent}
              isExtracting={isExtracting}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <InboxIcon className="size-12 mb-4 opacity-50" />
              <p>Select an article to read</p>
            </div>
          )}
        </div>
      </ResizablePanel>

      <ArticleModal
        article={selectedArticle}
        open={isFullscreen && selectedArticle !== null}
        onOpenChange={(open) => {
          if (!open) setIsFullscreen(false)
        }}
        onToggleStar={() => handleToggleStar()}
        onToggleReadLater={() => handleToggleReadLater()}
        onExtractContent={() => handleExtractContent()}
        isExtracting={isExtracting}
      />
    </ResizablePanelGroup>
  )
}
