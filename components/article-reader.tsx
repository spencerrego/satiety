"use client"

import * as React from "react"
import {
  StarIcon,
  BookmarkIcon,
  ExternalLinkIcon,
  DownloadIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArticleContent } from "@/components/article-content"
import { YouTubeEmbed } from "@/components/youtube-embed"
import { TwitchEmbed } from "@/components/twitch-embed"
import { extractVideoId } from "@/lib/feeds/youtube"
import { extractTwitchVideoId } from "@/lib/feeds/twitch"
import type { ArticleWithFeed } from "@/lib/db/queries/articles"

interface ArticleReaderProps {
  article: ArticleWithFeed
  onToggleStar?: () => void
  onToggleReadLater?: () => void
  onExtractContent?: () => void
  isExtracting?: boolean
}

function formatDate(date: Date | null): string {
  if (!date) return ""
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function ArticleReader({
  article,
  onToggleStar,
  onToggleReadLater,
  onExtractContent,
  isExtracting = false,
}: ArticleReaderProps) {
  const isYouTube = article.feedType === "youtube"
  const isTwitch = article.feedType === "twitch"
  const youtubeVideoId = isYouTube ? extractVideoId(article.url) : null
  const twitchVideoId = isTwitch ? extractTwitchVideoId(article.url) : null

  return (
    <ScrollArea className="h-full">
      <article className="max-w-2xl mx-auto px-6 py-8">
        <header className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            {article.feedFaviconUrl && (
              <img
                src={article.feedFaviconUrl}
                alt=""
                className="size-4 rounded"
                onError={(e) => {
                  e.currentTarget.style.display = "none"
                }}
              />
            )}
            <span>{article.feedTitle}</span>
            {article.author && (
              <>
                <span>·</span>
                <span>{article.author}</span>
              </>
            )}
          </div>

          <h1 className="text-2xl font-bold mb-3 leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center justify-between">
            <time className="text-sm text-muted-foreground">
              {formatDate(article.publishedAt)}
            </time>

            <div className="flex items-center gap-1">
              {onToggleStar && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onToggleStar()}
                  title={article.isStarred ? "Unstar" : "Star"}
                >
                  <StarIcon
                    className={article.isStarred ? "text-yellow-500 fill-yellow-500" : ""}
                  />
                </Button>
              )}

              {onToggleReadLater && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onToggleReadLater()}
                  title={article.isReadLater ? "Remove from Read Later" : "Save to Read Later"}
                >
                  <BookmarkIcon
                    className={article.isReadLater ? "text-primary fill-primary" : ""}
                  />
                </Button>
              )}

              {onExtractContent && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onExtractContent()}
                  disabled={isExtracting}
                  title="Extract full content"
                >
                  <DownloadIcon className={isExtracting ? "animate-pulse" : ""} />
                </Button>
              )}

              {article.url && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => window.open(article.url!, "_blank", "noopener,noreferrer")}
                  title="Open original"
                >
                  <ExternalLinkIcon />
                </Button>
              )}
            </div>
          </div>
        </header>

        {youtubeVideoId && (
          <YouTubeEmbed videoId={youtubeVideoId} title={article.title} className="mb-6" />
        )}

        {twitchVideoId && (
          <TwitchEmbed videoId={twitchVideoId} title={article.title} className="mb-6" />
        )}

        <ArticleContent html={article.content ?? article.summary ?? ""} />
      </article>
    </ScrollArea>
  )
}
