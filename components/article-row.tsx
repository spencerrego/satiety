"use client"

import * as React from "react"
import { StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ArticleContextMenu } from "@/components/article-context-menu"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticleRowProps {
  article: ArticleWithFeed
  isSelected?: boolean
  onClick?: () => void
  onToggleRead?: () => void
  onToggleStar?: () => void
  onToggleReadLater?: () => void
  onOpenOriginal?: () => void
}

function formatRelativeTime(date: Date | null): string {
  if (!date) return ""

  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }
  if (days > 1) return `${days}d ago`
  if (days === 1) return "Yesterday"
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return "Just now"
}

export const ArticleRow = React.forwardRef<HTMLDivElement, ArticleRowProps>(
  function ArticleRow({ article, isSelected, onClick, onToggleRead, onToggleStar, onToggleReadLater, onOpenOriginal }, ref) {
    return (
      <div ref={ref}>
        <ArticleContextMenu
          article={article}
          onToggleRead={onToggleRead}
          onToggleStar={onToggleStar}
          onToggleReadLater={onToggleReadLater}
          onOpenOriginal={onOpenOriginal}
        >
          <button
          type="button"
          onClick={onClick}
          className={cn(
            "w-full flex flex-col gap-1 px-4 py-3 text-left transition-colors border-b border-border/50 hover:bg-muted/50",
            isSelected && "bg-muted",
            !article.isRead && "bg-primary/5"
          )}
        >
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {!article.isRead && (
                  <span className="size-2 rounded-full bg-primary shrink-0" />
                )}
                <span className={cn(
                  "font-medium truncate",
                  article.isRead && "text-muted-foreground"
                )}>
                  {article.title}
                </span>
                {article.isStarred && (
                  <StarIcon className="size-3.5 text-yellow-500 fill-yellow-500 shrink-0" />
                )}
              </div>
            </div>
            <span className="text-xs text-muted-foreground shrink-0">
              {formatRelativeTime(article.publishedAt)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {article.feedFaviconUrl && (
              <img
                src={article.feedFaviconUrl}
                alt=""
                className="size-4 rounded"
                onError={(e) => {
                  e.currentTarget.style.display = "none"
                }}
              />
            )}
            <span className="truncate">{article.feedTitle}</span>
            {article.summary && (
              <>
                <span className="text-border">·</span>
                <span className="truncate opacity-75">{article.summary}</span>
              </>
            )}
          </div>
        </button>
        </ArticleContextMenu>
      </div>
    )
  }
)
