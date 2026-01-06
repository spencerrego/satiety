import * as React from "react"
import { InboxIcon } from "lucide-react"

interface ArticleListEmptyProps {
  message?: string
  action?: React.ReactNode
}

export function ArticleListEmpty({
  message = "No articles to display",
  action,
}: ArticleListEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <InboxIcon className="size-12 text-muted-foreground/50 mb-4" />
      <p className="text-muted-foreground mb-4">{message}</p>
      {action}
    </div>
  )
}
