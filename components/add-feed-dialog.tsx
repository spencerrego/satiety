"use client"

import * as React from "react"
import { RssIcon, LoaderIcon, AlertCircleIcon, CheckCircleIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface DiscoveredFeed {
  url: string
  title: string
  description?: string
  siteUrl?: string
  faviconUrl?: string
}

interface Folder {
  id: number
  name: string
}

type DiscoveryState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; feed: DiscoveredFeed }
  | { status: "error"; message: string }

interface AddFeedDialogProps {
  trigger?: React.ReactNode
  folders?: Folder[]
  onFeedAdded?: (feed: { id: number; title: string }) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function AddFeedDialog({ trigger, folders = [], onFeedAdded, open: controlledOpen, onOpenChange }: AddFeedDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const setOpen = isControlled ? (onOpenChange ?? (() => {})) : setInternalOpen
  const [url, setUrl] = React.useState("")
  const [folderId, setFolderId] = React.useState<string>("")
  const [discoveryState, setDiscoveryState] = React.useState<DiscoveryState>({ status: "idle" })
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const resetState = React.useCallback(() => {
    setUrl("")
    setFolderId("")
    setDiscoveryState({ status: "idle" })
    setIsSubmitting(false)
  }, [])

  const handleOpenChange = React.useCallback((newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      resetState()
    }
  }, [resetState])

  const discoverFeed = React.useCallback(async (feedUrl: string) => {
    if (!feedUrl.trim()) {
      setDiscoveryState({ status: "idle" })
      return
    }

    setDiscoveryState({ status: "loading" })

    try {
      const response = await fetch("/api/feeds/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: feedUrl }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to discover feed")
      }

      const feed = await response.json()
      setDiscoveryState({ status: "success", feed })
    } catch (error) {
      setDiscoveryState({
        status: "error",
        message: error instanceof Error ? error.message : "Failed to discover feed",
      })
    }
  }, [])

  const handleUrlBlur = React.useCallback(() => {
    if (url.trim() && discoveryState.status === "idle") {
      discoverFeed(url)
    }
  }, [url, discoveryState.status, discoverFeed])

  const handleUrlKeyDown = React.useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && url.trim()) {
      e.preventDefault()
      discoverFeed(url)
    }
  }, [url, discoverFeed])

  const handleSubmit = React.useCallback(async (e: React.FormEvent) => {
    e.preventDefault()

    if (discoveryState.status !== "success") {
      if (url.trim()) {
        await discoverFeed(url)
      }
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/feeds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: discoveryState.feed.url,
          folderId: folderId ? parseInt(folderId, 10) : undefined,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to add feed")
      }

      const newFeed = await response.json()
      onFeedAdded?.(newFeed)
      handleOpenChange(false)
    } catch (error) {
      setDiscoveryState({
        status: "error",
        message: error instanceof Error ? error.message : "Failed to add feed",
      })
    } finally {
      setIsSubmitting(false)
    }
  }, [discoveryState, url, folderId, discoverFeed, onFeedAdded, handleOpenChange])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button variant="outline" size="sm">
              <RssIcon data-icon="inline-start" />
              Add Feed
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Feed</DialogTitle>
          <DialogDescription>
            Enter a feed URL or website address to subscribe
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="feed-url">URL</Label>
            <Input
              id="feed-url"
              type="url"
              placeholder="https://example.com/feed.xml"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                if (discoveryState.status !== "idle") {
                  setDiscoveryState({ status: "idle" })
                }
              }}
              onBlur={handleUrlBlur}
              onKeyDown={handleUrlKeyDown}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          {discoveryState.status === "loading" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderIcon className="size-4 animate-spin" />
              Discovering feed...
            </div>
          )}

          {discoveryState.status === "error" && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircleIcon className="size-4" />
              {discoveryState.message}
            </div>
          )}

          {discoveryState.status === "success" && (
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <div className="flex items-start gap-3">
                {discoveryState.feed.faviconUrl ? (
                  <img
                    src={discoveryState.feed.faviconUrl}
                    alt=""
                    className="size-8 rounded"
                    onError={(e) => {
                      e.currentTarget.style.display = "none"
                    }}
                  />
                ) : (
                  <div className="flex size-8 items-center justify-center rounded bg-muted">
                    <RssIcon className="size-4 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{discoveryState.feed.title}</span>
                    <CheckCircleIcon className="size-4 text-green-500 shrink-0" />
                  </div>
                  {discoveryState.feed.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                      {discoveryState.feed.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {discoveryState.feed.url}
                  </p>
                </div>
              </div>
            </div>
          )}

          {folders.length > 0 && (
            <div className="grid gap-2">
              <Label htmlFor="folder">Folder (optional)</Label>
              <Select value={folderId} onValueChange={setFolderId} disabled={isSubmitting}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="No folder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No folder</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder.id} value={String(folder.id)}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button
              type="submit"
              disabled={!url.trim() || isSubmitting || discoveryState.status === "loading"}
            >
              {isSubmitting && <LoaderIcon className="size-4 animate-spin" data-icon="inline-start" />}
              {discoveryState.status === "success" ? "Add Feed" : "Discover & Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
