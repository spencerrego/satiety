"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  InboxIcon,
  ListIcon,
  StarIcon,
  BookmarkIcon,
  RssIcon,
  PlusIcon,
  RefreshCwIcon,
  CheckCheckIcon,
  KeyboardIcon,
} from "lucide-react"

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  CommandSeparator,
} from "@/components/ui/command"

interface SearchResult {
  id: number
  title: string
  url: string
  summary: string | null
  publishedAt: Date | null
  isRead: boolean
  feedId: number
  feedTitle: string
  feedFaviconUrl: string | null
}

interface Feed {
  id: number
  title: string
  faviconUrl: string | null
  unreadCount: number
}

interface CommandPaletteProps {
  feeds?: Feed[]
  onAddFeed?: () => void
  onRefreshFeed?: () => void
  onMarkAllRead?: () => void
  onOpenShortcuts?: () => void
}

export function CommandPalette({
  feeds = [],
  onAddFeed,
  onRefreshFeed,
  onMarkAllRead,
  onOpenShortcuts,
}: CommandPaletteProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [results, setResults] = React.useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  React.useEffect(() => {
    if (!query || query.length < 2) {
      setResults([])
      return
    }

    const searchArticles = async () => {
      setIsSearching(true)
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (response.ok) {
          const data = await response.json()
          setResults(data.articles || [])
        }
      } catch (error) {
        console.error("Search failed:", error)
      } finally {
        setIsSearching(false)
      }
    }

    const debounce = setTimeout(searchArticles, 300)
    return () => clearTimeout(debounce)
  }, [query])

  const filteredFeeds = React.useMemo(() => {
    if (!query) return feeds
    const lowerQuery = query.toLowerCase()
    return feeds.filter((feed) =>
      feed.title.toLowerCase().includes(lowerQuery)
    )
  }, [feeds, query])

  const handleSelect = React.useCallback(
    (value: string) => {
      setOpen(false)
      setQuery("")
      router.push(value)
    },
    [router]
  )

  const handleArticleSelect = React.useCallback(
    (articleId: number, feedId: number) => {
      setOpen(false)
      setQuery("")
      router.push(`/feed/${feedId}?article=${articleId}`)
    },
    [router]
  )

  const handleAction = React.useCallback(
    (action: (() => void) | undefined) => {
      setOpen(false)
      setQuery("")
      action?.()
    },
    []
  )

  const showFeeds = filteredFeeds.length > 0 && (query.length === 0 || query.length >= 1)

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search articles, feeds, or commands..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {isSearching ? "Searching..." : "No results found."}
          </CommandEmpty>

          {results.length > 0 && (
            <CommandGroup heading="Articles">
              {results.map((article) => (
                <CommandItem
                  key={article.id}
                  onSelect={() => handleArticleSelect(article.id, article.feedId)}
                >
                  {article.feedFaviconUrl ? (
                    <img
                      src={article.feedFaviconUrl}
                      alt=""
                      className="h-4 w-4 rounded"
                    />
                  ) : (
                    <RssIcon className="h-4 w-4" />
                  )}
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="truncate">{article.title}</span>
                    <span className="text-xs text-muted-foreground truncate">
                      {article.feedTitle}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {showFeeds && (
            <CommandGroup heading="Feeds">
              {filteredFeeds.slice(0, 8).map((feed) => (
                <CommandItem
                  key={feed.id}
                  onSelect={() => handleSelect(`/feed/${feed.id}`)}
                >
                  {feed.faviconUrl ? (
                    <img
                      src={feed.faviconUrl}
                      alt=""
                      className="h-4 w-4 rounded"
                    />
                  ) : (
                    <RssIcon className="h-4 w-4" />
                  )}
                  <span className="truncate">{feed.title}</span>
                  {feed.unreadCount > 0 && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {feed.unreadCount}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {!query && (
            <>
              <CommandGroup heading="Navigation">
                <CommandItem onSelect={() => handleSelect("/inbox")}>
                  <InboxIcon className="h-4 w-4" />
                  <span>Go to Inbox</span>
                  <CommandShortcut>g i</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelect("/all")}>
                  <ListIcon className="h-4 w-4" />
                  <span>Go to All Articles</span>
                  <CommandShortcut>g a</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelect("/starred")}>
                  <StarIcon className="h-4 w-4" />
                  <span>Go to Starred</span>
                  <CommandShortcut>g s</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleSelect("/read-later")}>
                  <BookmarkIcon className="h-4 w-4" />
                  <span>Go to Read Later</span>
                  <CommandShortcut>g l</CommandShortcut>
                </CommandItem>
              </CommandGroup>

              <CommandSeparator />

              <CommandGroup heading="Actions">
                <CommandItem onSelect={() => handleAction(onAddFeed)}>
                  <PlusIcon className="h-4 w-4" />
                  <span>Add new feed</span>
                  <CommandShortcut>n</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleAction(onRefreshFeed)}>
                  <RefreshCwIcon className="h-4 w-4" />
                  <span>Refresh current feed</span>
                  <CommandShortcut>r</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleAction(onMarkAllRead)}>
                  <CheckCheckIcon className="h-4 w-4" />
                  <span>Mark all as read</span>
                  <CommandShortcut>Shift+A</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => handleAction(onOpenShortcuts)}>
                  <KeyboardIcon className="h-4 w-4" />
                  <span>Keyboard shortcuts</span>
                  <CommandShortcut>?</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
