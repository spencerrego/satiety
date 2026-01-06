"use client"

import { cn } from "@/lib/utils"

interface TwitchEmbedProps {
  videoId: string
  title?: string
  className?: string
}

export function TwitchEmbed({ videoId, title, className }: TwitchEmbedProps) {
  const parentDomain = typeof window !== "undefined" ? window.location.hostname : "localhost"
  
  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-xl", className)}>
      <iframe
        src={`https://player.twitch.tv/?video=${videoId}&parent=${parentDomain}&autoplay=false`}
        title={title ?? "Twitch video"}
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    </div>
  )
}
