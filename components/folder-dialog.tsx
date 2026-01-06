"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LoaderIcon } from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface FolderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  folder?: { id: number; name: string } | null
  onSuccess?: () => void
}

export function FolderDialog({
  open,
  onOpenChange,
  folder,
  onSuccess,
}: FolderDialogProps) {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)

  const isEditing = !!folder

  React.useEffect(() => {
    if (open && folder) {
      setName(folder.name)
    } else if (!open) {
      setName("")
    }
  }, [open, folder])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error("Folder name is required")
      return
    }

    setIsSaving(true)
    try {
      const url = isEditing ? `/api/folders/${folder.id}` : "/api/folders"
      const method = isEditing ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      })

      if (response.ok) {
        toast.success(isEditing ? "Folder updated" : "Folder created")
        onOpenChange(false)
        onSuccess?.()
        router.refresh()
      } else {
        const data = await response.json()
        toast.error(data.error || "Failed to save folder")
      }
    } catch (error) {
      console.error("Failed to save folder:", error)
      toast.error("Failed to save folder")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Folder" : "New Folder"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the folder name"
              : "Create a new folder to organize your feeds"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Folder name"
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !name.trim()}>
              {isSaving && <LoaderIcon className="size-4 animate-spin mr-2" />}
              {isEditing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
