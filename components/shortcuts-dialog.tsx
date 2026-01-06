"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const SHORTCUTS = [
  {
    category: "Navigation",
    shortcuts: [
      { keys: ["j", "↓"], description: "Move to next article" },
      { keys: ["k", "↑"], description: "Move to previous article" },
      { keys: ["Enter"], description: "Open selected article" },
      { keys: ["Escape"], description: "Close reader panel" },
      { keys: ["g", "i"], description: "Go to Inbox" },
      { keys: ["g", "a"], description: "Go to All Articles" },
      { keys: ["g", "s"], description: "Go to Starred" },
      { keys: ["g", "l"], description: "Go to Read Later" },
    ],
  },
  {
    category: "Article Actions",
    shortcuts: [
      { keys: ["s"], description: "Toggle star" },
      { keys: ["m"], description: "Toggle read/unread" },
      { keys: ["b"], description: "Toggle read later" },
      { keys: ["v"], description: "Open original URL" },
      { keys: ["e"], description: "Extract full content" },
      { keys: ["f"], description: "Toggle fullscreen reader" },
    ],
  },
  {
    category: "Feed Actions",
    shortcuts: [
      { keys: ["r"], description: "Refresh current feed" },
      { keys: ["⌘", "Shift", "R"], description: "Refresh all feeds" },
      { keys: ["Shift", "A"], description: "Mark all as read" },
      { keys: ["n"], description: "Add new feed" },
    ],
  },
  {
    category: "General",
    shortcuts: [
      { keys: ["⌘", "K"], description: "Open command palette" },
      { keys: ["?"], description: "Show keyboard shortcuts" },
    ],
  },
]

function KeyboardKey({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="px-2 py-1 text-xs font-medium bg-muted border border-border rounded">
      {children}
    </kbd>
  )
}

export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 pr-4">
            {SHORTCUTS.map((section) => (
              <div key={section.category}>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  {section.category}
                </h3>
                <div className="space-y-2">
                  {section.shortcuts.map((shortcut, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-sm">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIdx) => (
                          <React.Fragment key={keyIdx}>
                            {keyIdx > 0 && (
                              <span className="text-xs text-muted-foreground">+</span>
                            )}
                            <KeyboardKey>{key}</KeyboardKey>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
