"use client"

import * as React from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArticleRow } from "@/components/article-row"
import { ArticleListEmpty } from "@/components/article-list-empty"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticleListProps {
  articles: ArticleWithFeed[]
  selectedId?: number | null
  onSelect?: (article: ArticleWithFeed) => void
  onToggleRead?: (article: ArticleWithFeed) => void
  onToggleStar?: (article: ArticleWithFeed) => void
  onToggleReadLater?: (article: ArticleWithFeed) => void
  onOpenOriginal?: (article: ArticleWithFeed) => void
  emptyMessage?: string
  emptyAction?: React.ReactNode
  setArticleRef?: (id: number, ref: HTMLDivElement | null) => void
}

export function ArticleList({
  articles,
  selectedId,
  onSelect,
  onToggleRead,
  onToggleStar,
  onToggleReadLater,
  onOpenOriginal,
  emptyMessage,
  emptyAction,
  setArticleRef,
}: ArticleListProps) {
  if (articles.length === 0) {
    return <ArticleListEmpty message={emptyMessage} action={emptyAction} />
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col">
        {articles.map((article) => (
          <ArticleRow
            key={article.id}
            article={article}
            isSelected={selectedId === article.id}
            onClick={() => onSelect?.(article)}
            onToggleRead={() => onToggleRead?.(article)}
            onToggleStar={() => onToggleStar?.(article)}
            onToggleReadLater={() => onToggleReadLater?.(article)}
            onOpenOriginal={() => onOpenOriginal?.(article)}
            ref={(ref: HTMLDivElement | null) => setArticleRef?.(article.id, ref)}
          />
        ))}
      </div>
    </ScrollArea>
  )
}
