"use client"

import * as React from "react"
import { ArticleReader } from "@/components/article-reader"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticlePanelProps {
  article: ArticleWithFeed
  onToggleStar?: () => void
  onToggleReadLater?: () => void
  onOpenOriginal?: () => void
  onExtractContent?: () => void
  isExtracting?: boolean
}

export function ArticlePanel({
  article,
  onToggleStar,
  onToggleReadLater,
  onOpenOriginal,
  onExtractContent,
  isExtracting,
}: ArticlePanelProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "instant" })
    }
  }, [article.id])

  return (
    <div ref={scrollRef} className="h-full overflow-auto">
      <ArticleReader
        article={article}
        onToggleStar={onToggleStar}
        onToggleReadLater={onToggleReadLater}
        onOpenOriginal={onOpenOriginal}
        onExtractContent={onExtractContent}
        isExtracting={isExtracting}
      />
    </div>
  )
}
