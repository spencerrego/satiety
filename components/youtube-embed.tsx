"use client"

import { cn } from "@/lib/utils"

interface YouTubeEmbedProps {
  videoId: string
  title?: string
  className?: string
}

export function YouTubeEmbed({ videoId, title, className }: YouTubeEmbedProps) {
  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-xl", className)}>
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?rel=0`}
        title={title ?? "YouTube video"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    </div>
  )
}
