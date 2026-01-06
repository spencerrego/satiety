"use client"

import * as React from "react"
import { UploadIcon, LoaderIcon, CheckCircleIcon, AlertCircleIcon, FileIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ImportResult {
  foldersCreated: number
  feedsCreated: number
  feedsSkipped: number
  errors: string[]
}

type ImportState =
  | { status: "idle" }
  | { status: "uploading" }
  | { status: "success"; result: ImportResult }
  | { status: "error"; message: string }

interface ImportOpmlDialogProps {
  trigger?: React.ReactNode
  onImportComplete?: () => void
}

export function ImportOpmlDialog({ trigger, onImportComplete }: ImportOpmlDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [importState, setImportState] = React.useState<ImportState>({ status: "idle" })
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const resetState = React.useCallback(() => {
    setImportState({ status: "idle" })
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  const handleOpenChange = React.useCallback((newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      resetState()
    }
  }, [resetState])

  const handleFileChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setImportState({ status: "idle" })
    }
  }, [])

  const handleDrop = React.useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && (file.name.endsWith(".opml") || file.name.endsWith(".xml"))) {
      setSelectedFile(file)
      setImportState({ status: "idle" })
    }
  }, [])

  const handleDragOver = React.useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }, [])

  const handleImport = React.useCallback(async () => {
    if (!selectedFile) return

    setImportState({ status: "uploading" })

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const response = await fetch("/api/import", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to import OPML")
      }

      const result = await response.json()
      setImportState({ status: "success", result })
      onImportComplete?.()
    } catch (error) {
      setImportState({
        status: "error",
        message: error instanceof Error ? error.message : "Failed to import OPML",
      })
    }
  }, [selectedFile, onImportComplete])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            <UploadIcon data-icon="inline-start" />
            Import OPML
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import OPML</DialogTitle>
          <DialogDescription>
            Import feeds and folders from an OPML file exported from another RSS reader
          </DialogDescription>
        </DialogHeader>

        {importState.status === "idle" && (
          <div
            className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".opml,.xml"
              onChange={handleFileChange}
              className="hidden"
            />
            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <FileIcon className="size-8 text-muted-foreground" />
                <span className="font-medium">{selectedFile.name}</span>
                <span className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <UploadIcon className="size-8 text-muted-foreground" />
                <span className="font-medium">Drop OPML file here or click to browse</span>
                <span className="text-sm text-muted-foreground">
                  Supports .opml and .xml files
                </span>
              </div>
            )}
          </div>
        )}

        {importState.status === "uploading" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <LoaderIcon className="size-8 animate-spin text-muted-foreground" />
            <span className="text-muted-foreground">Importing feeds...</span>
          </div>
        )}

        {importState.status === "success" && (
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircleIcon className="size-5 text-green-500" />
              <span className="font-medium">Import Complete</span>
            </div>
            <div className="grid gap-1 text-sm text-muted-foreground">
              <div>Folders created: {importState.result.foldersCreated}</div>
              <div>Feeds imported: {importState.result.feedsCreated}</div>
              {importState.result.feedsSkipped > 0 && (
                <div>Feeds skipped (already exist): {importState.result.feedsSkipped}</div>
              )}
              {importState.result.errors.length > 0 && (
                <div className="text-destructive mt-2">
                  {importState.result.errors.length} error(s) occurred
                </div>
              )}
            </div>
          </div>
        )}

        {importState.status === "error" && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircleIcon className="size-4" />
            {importState.message}
          </div>
        )}

        <DialogFooter>
          {importState.status === "success" ? (
            <Button onClick={() => handleOpenChange(false)}>Done</Button>
          ) : (
            <Button
              onClick={handleImport}
              disabled={!selectedFile || importState.status === "uploading"}
            >
              {importState.status === "uploading" && (
                <LoaderIcon className="size-4 animate-spin" data-icon="inline-start" />
              )}
              Import
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
