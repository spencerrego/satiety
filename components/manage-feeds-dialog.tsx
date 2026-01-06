"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  RssIcon,
  PencilIcon,
  Trash2Icon,
  LoaderIcon,
  CheckIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Feed {
  id: number
  title: string
  url: string
  faviconUrl: string | null
  folderId: number | null
}

interface Folder {
  id: number
  name: string
}

interface ManageFeedsDialogProps {
  trigger?: React.ReactNode
}

export function ManageFeedsDialog({ trigger }: ManageFeedsDialogProps) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [feeds, setFeeds] = React.useState<Feed[]>([])
  const [folders, setFolders] = React.useState<Folder[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [editingId, setEditingId] = React.useState<number | null>(null)
  const [editTitle, setEditTitle] = React.useState("")
  const [editFolderId, setEditFolderId] = React.useState<string>("")
  const [isSaving, setIsSaving] = React.useState(false)
  const [deleteId, setDeleteId] = React.useState<number | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const loadFeeds = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const [feedsRes, foldersRes] = await Promise.all([
        fetch("/api/feeds"),
        fetch("/api/folders"),
      ])
      
      if (feedsRes.ok && foldersRes.ok) {
        const feedsData = await feedsRes.json()
        const foldersData = await foldersRes.json()
        
        const allFeeds: Feed[] = [
          ...feedsData.folders.flatMap((f: { feeds: Feed[] }) => f.feeds),
          ...feedsData.uncategorized,
        ]
        setFeeds(allFeeds)
        setFolders(foldersData)
      }
    } catch (error) {
      console.error("Failed to load feeds:", error)
      toast.error("Failed to load feeds")
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    if (open) {
      loadFeeds()
    }
  }, [open, loadFeeds])

  const handleEdit = (feed: Feed) => {
    setEditingId(feed.id)
    setEditTitle(feed.title)
    setEditFolderId(feed.folderId?.toString() ?? "none")
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditTitle("")
    setEditFolderId("")
  }

  const handleSaveEdit = async (feedId: number) => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/feeds/${feedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          folderId: editFolderId === "none" ? null : parseInt(editFolderId, 10),
        }),
      })

      if (response.ok) {
        toast.success("Feed updated")
        setEditingId(null)
        await loadFeeds()
        router.refresh()
      } else {
        toast.error("Failed to update feed")
      }
    } catch (error) {
      console.error("Failed to update feed:", error)
      toast.error("Failed to update feed")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/feeds/${deleteId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast.success("Feed deleted")
        setDeleteId(null)
        await loadFeeds()
        router.refresh()
      } else {
        toast.error("Failed to delete feed")
      }
    } catch (error) {
      console.error("Failed to delete feed:", error)
      toast.error("Failed to delete feed")
    } finally {
      setIsDeleting(false)
    }
  }

  const feedToDelete = feeds.find((f) => f.id === deleteId)

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger ?? <Button variant="outline">Manage Feeds</Button>}
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage Feeds</DialogTitle>
            <DialogDescription>
              Edit or delete your RSS feeds. Changes are saved automatically.
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoaderIcon className="size-8 animate-spin text-muted-foreground" />
            </div>
          ) : feeds.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No feeds yet. Add some feeds to get started.
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-2">
                {feeds.map((feed) => (
                  <div
                    key={feed.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card"
                  >
                    {feed.faviconUrl ? (
                      <img
                        src={feed.faviconUrl}
                        alt=""
                        className="size-5 rounded"
                        onError={(e) => {
                          e.currentTarget.style.display = "none"
                        }}
                      />
                    ) : (
                      <RssIcon className="size-5 text-muted-foreground" />
                    )}

                    {editingId === feed.id ? (
                      <div className="flex-1 flex items-center gap-2">
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="flex-1"
                          placeholder="Feed title"
                        />
                        <Select
                          value={editFolderId}
                          onValueChange={setEditFolderId}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue placeholder="No folder" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No folder</SelectItem>
                            {folders.map((folder) => (
                              <SelectItem
                                key={folder.id}
                                value={folder.id.toString()}
                              >
                                {folder.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleSaveEdit(feed.id)}
                          disabled={isSaving}
                        >
                          {isSaving ? (
                            <LoaderIcon className="size-4 animate-spin" />
                          ) : (
                            <CheckIcon className="size-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={handleCancelEdit}
                        >
                          <XIcon className="size-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{feed.title}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {feed.url}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleEdit(feed)}
                          >
                            <PencilIcon className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteId(feed.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2Icon className="size-4" />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete feed?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete &quot;{feedToDelete?.title}&quot; and all its articles.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
