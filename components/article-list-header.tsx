"use client"

import * as React from "react"
import { RefreshCwIcon, CheckCheckIcon, LoaderIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ArticleListHeaderProps {
  title: string
  count?: number
  showRefresh?: boolean
  onRefresh?: () => void
  onMarkAllRead?: () => void
  isRefreshing?: boolean
}

export function ArticleListHeader({
  title,
  count,
  showRefresh = false,
  onRefresh,
  onMarkAllRead,
  isRefreshing = false,
}: ArticleListHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold">{title}</h1>
        {count !== undefined && count > 0 && (
          <span className="text-sm text-muted-foreground">({count})</span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {onMarkAllRead && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onMarkAllRead}
            title="Mark all as read"
          >
            <CheckCheckIcon className="size-4" />
          </Button>
        )}
        {showRefresh && onRefresh && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh"
          >
            {isRefreshing ? (
              <LoaderIcon className="size-4 animate-spin" />
            ) : (
              <RefreshCwIcon className="size-4" />
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
