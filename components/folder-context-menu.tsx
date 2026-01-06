"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { PencilIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Folder {
  id: number
  name: string
}

interface FolderContextMenuProps {
  folder: Folder
  feedCount: number
  children: React.ReactNode
  onEdit: (folder: Folder) => void
}

export function FolderContextMenu({
  folder,
  feedCount,
  children,
  onEdit,
}: FolderContextMenuProps) {
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const handleDelete = React.useCallback(async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/folders/${folder.id}`, {
        method: "DELETE",
      })
      if (response.ok) {
        toast.success(`Folder "${folder.name}" deleted`)
        router.push("/inbox")
        router.refresh()
      } else {
        const data = await response.json()
        toast.error(data.error || "Failed to delete folder")
      }
    } catch (error) {
      console.error("Failed to delete folder:", error)
      toast.error("Failed to delete folder")
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }, [folder.id, folder.name, router])

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem onClick={() => onEdit(folder)}>
            <PencilIcon className="mr-2 size-4" />
            Rename
          </ContextMenuItem>
          <ContextMenuItem
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            disabled={feedCount > 0}
          >
            <Trash2Icon className="mr-2 size-4" />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete folder?</AlertDialogTitle>
            <AlertDialogDescription>
              {feedCount > 0
                ? `Cannot delete "${folder.name}" because it contains ${feedCount} feed(s). Move or delete the feeds first.`
                : `This will delete the folder "${folder.name}". This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {feedCount === 0 && (
              <AlertDialogAction
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
