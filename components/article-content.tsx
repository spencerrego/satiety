"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface ArticleContentProps {
  html: string
  className?: string
}

export function ArticleContent({ html, className }: ArticleContentProps) {
  return (
    <div
      className={cn(
        "prose prose-invert prose-sm max-w-none",
        "prose-headings:font-semibold prose-headings:text-foreground",
        "prose-h1:text-xl prose-h2:text-lg prose-h3:text-base",
        "prose-p:text-muted-foreground prose-p:leading-relaxed",
        "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
        "prose-strong:text-foreground prose-strong:font-semibold",
        "prose-code:text-sm prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded",
        "prose-pre:bg-muted prose-pre:rounded-xl",
        "prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground",
        "prose-ul:text-muted-foreground prose-ol:text-muted-foreground",
        "prose-li:marker:text-muted-foreground",
        "prose-img:rounded-xl prose-img:max-w-full prose-img:h-auto",
        "prose-hr:border-border",
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
