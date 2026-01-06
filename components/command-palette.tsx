"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  InboxIcon,
  ListIcon,
  StarIcon,
  BookmarkIcon,
  RssIcon,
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

export function CommandPalette() {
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

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search articles or commands..."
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
            </>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
