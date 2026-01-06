"use client"

import * as React from "react"
import {
  MailOpenIcon,
  MailIcon,
  StarIcon,
  BookmarkIcon,
  ExternalLinkIcon,
} from "lucide-react"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticleContextMenuProps {
  article: ArticleWithFeed
  children: React.ReactNode
  onToggleRead?: () => void
  onToggleStar?: () => void
  onToggleReadLater?: () => void
  onOpenOriginal?: () => void
}

export function ArticleContextMenu({
  article,
  children,
  onToggleRead,
  onToggleStar,
  onToggleReadLater,
  onOpenOriginal,
}: ArticleContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem onClick={onToggleRead}>
          {article.isRead ? (
            <>
              <MailIcon className="mr-2 size-4" />
              Mark as unread
            </>
          ) : (
            <>
              <MailOpenIcon className="mr-2 size-4" />
              Mark as read
            </>
          )}
        </ContextMenuItem>
        <ContextMenuItem onClick={onToggleStar}>
          <StarIcon
            className={`mr-2 size-4 ${article.isStarred ? "text-yellow-500 fill-yellow-500" : ""}`}
          />
          {article.isStarred ? "Unstar" : "Star"}
        </ContextMenuItem>
        <ContextMenuItem onClick={onToggleReadLater}>
          <BookmarkIcon
            className={`mr-2 size-4 ${article.isReadLater ? "text-primary fill-primary" : ""}`}
          />
          {article.isReadLater ? "Remove from Read Later" : "Save to Read Later"}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onOpenOriginal}>
          <ExternalLinkIcon className="mr-2 size-4" />
          Open original
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
