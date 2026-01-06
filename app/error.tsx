"use client"

import * as React from "react"
import { AlertCircleIcon, RefreshCwIcon, HomeIcon } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  React.useEffect(() => {
    console.error("Route error:", error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <div className="flex flex-col items-center text-center max-w-md">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-6">
          <AlertCircleIcon className="size-8 text-destructive" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground mb-6">
          An error occurred while loading this page. This might be a temporary issue.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground mb-4 font-mono">
            Error ID: {error.digest}
          </p>
        )}
        <div className="flex gap-3">
          <Button onClick={reset} variant="outline">
            <RefreshCwIcon className="size-4 mr-2" />
            Try again
          </Button>
          <Button asChild>
            <Link href="/inbox">
              <HomeIcon className="size-4 mr-2" />
              Go to Inbox
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
