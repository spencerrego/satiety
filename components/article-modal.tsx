"use client"

import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetClose,
} from "@/components/ui/sheet"
import { ArticleReader } from "@/components/article-reader"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticleModalProps {
  article: ArticleWithFeed | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onToggleStar?: () => void
  onToggleReadLater?: () => void
  onOpenOriginal?: () => void
  onExtractContent?: () => void
  isExtracting?: boolean
}

export function ArticleModal({
  article,
  open,
  onOpenChange,
  onToggleStar,
  onToggleReadLater,
  onOpenOriginal,
  onExtractContent,
  isExtracting,
}: ArticleModalProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl p-0"
        showCloseButton={false}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <SheetClose asChild>
            <Button variant="ghost" size="icon-sm">
              <ArrowLeftIcon />
              <span className="sr-only">Close</span>
            </Button>
          </SheetClose>
          <span className="text-sm text-muted-foreground truncate">
            {article?.feedTitle}
          </span>
        </div>

        {article && (
          <ArticleReader
            article={article}
            onToggleStar={onToggleStar}
            onToggleReadLater={onToggleReadLater}
            onOpenOriginal={onOpenOriginal}
            onExtractContent={onExtractContent}
            isExtracting={isExtracting}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
