"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  RefreshCwIcon,
  MailOpenIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { FeedWithCount } from "@/lib/db/queries/feeds"

interface FeedContextMenuProps {
  feed: FeedWithCount
  children: React.ReactNode
  onRefresh?: () => void
}

export function FeedContextMenu({
  feed,
  children,
  onRefresh,
}: FeedContextMenuProps) {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isMarkingRead, setIsMarkingRead] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)

  const handleRefresh = React.useCallback(async () => {
    setIsRefreshing(true)
    try {
      const response = await fetch(`/api/feeds/${feed.id}/refresh`, {
        method: "POST",
      })
      if (response.ok) {
        const data = await response.json()
        toast.success(`Feed refreshed: ${data.newArticles} new articles`)
        onRefresh?.()
        router.refresh()
      } else {
        toast.error("Failed to refresh feed")
      }
    } catch (error) {
      console.error("Failed to refresh feed:", error)
      toast.error("Failed to refresh feed")
    } finally {
      setIsRefreshing(false)
    }
  }, [feed.id, onRefresh, router])

  const handleMarkAllRead = React.useCallback(async () => {
    setIsMarkingRead(true)
    try {
      const response = await fetch(`/api/feeds/${feed.id}/mark-all-read`, {
        method: "POST",
      })
      if (response.ok) {
        const data = await response.json()
        toast.success(`Marked ${data.count} articles as read`)
        onRefresh?.()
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
  }, [feed.id, onRefresh, router])

  const handleEdit = React.useCallback(() => {
    router.push(`/feed/${feed.id}/edit`)
  }, [feed.id, router])

  const handleUnsubscribe = React.useCallback(async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/feeds/${feed.id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        toast.success(`Unsubscribed from "${feed.title}"`)
        onRefresh?.()
        router.push("/inbox")
        router.refresh()
      } else {
        toast.error("Failed to unsubscribe")
      }
    } catch (error) {
      console.error("Failed to unsubscribe:", error)
      toast.error("Failed to unsubscribe")
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }, [feed.id, feed.title, onRefresh, router])

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuItem
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCwIcon className={`mr-2 size-4 ${isRefreshing ? "animate-spin" : ""}`} />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </ContextMenuItem>
          <ContextMenuItem
            onClick={handleMarkAllRead}
            disabled={isMarkingRead || feed.unreadCount === 0}
          >
            <MailOpenIcon className="mr-2 size-4" />
            {isMarkingRead ? "Marking..." : "Mark all as read"}
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={handleEdit}>
            <PencilIcon className="mr-2 size-4" />
            Edit
          </ContextMenuItem>
          <ContextMenuItem
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2Icon className="mr-2 size-4" />
            Unsubscribe
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsubscribe from feed?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove &quot;{feed.title}&quot; and all its articles from your
              library. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnsubscribe}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Unsubscribing..." : "Unsubscribe"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
