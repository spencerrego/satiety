"use client"

import * as React from "react"
import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react"

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  React.useEffect(() => {
    console.error("Global error:", error)
  }, [error])

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <div className="flex flex-col items-center justify-center min-h-screen p-8">
          <div className="flex flex-col items-center text-center max-w-md">
            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 mb-6">
              <AlertTriangleIcon className="size-10 text-destructive" />
            </div>
            <h1 className="text-2xl font-semibold mb-2">Application Error</h1>
            <p className="text-muted-foreground mb-6">
              A critical error occurred and the application could not recover. 
              Please try refreshing the page.
            </p>
            {error.digest && (
              <p className="text-xs text-muted-foreground mb-4 font-mono">
                Error ID: {error.digest}
              </p>
            )}
            <button
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <RefreshCwIcon className="size-4" />
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
