import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { folders, feeds } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

type Params = Promise<{ id: string }>

export async function GET(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const folderId = parseInt(id, 10)

    if (isNaN(folderId)) {
      return NextResponse.json(
        { error: "Invalid folder ID" },
        { status: 400 }
      )
    }

    const [folder] = await db
      .select()
      .from(folders)
      .where(eq(folders.id, folderId))

    if (!folder) {
      return NextResponse.json(
        { error: "Folder not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(folder)
  } catch (error) {
    console.error("Error fetching folder:", error)
    return NextResponse.json(
      { error: "Failed to fetch folder" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const folderId = parseInt(id, 10)

    if (isNaN(folderId)) {
      return NextResponse.json(
        { error: "Invalid folder ID" },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, icon, color, position } = body as {
      name?: string
      icon?: string | null
      color?: string | null
      position?: number
    }

    const updateData: {
      name?: string
      icon?: string | null
      color?: string | null
      position?: number
      updatedAt: Date
    } = {
      updatedAt: new Date(),
    }

    if (name !== undefined) updateData.name = name
    if (icon !== undefined) updateData.icon = icon
    if (color !== undefined) updateData.color = color
    if (position !== undefined) updateData.position = position

    const [updatedFolder] = await db
      .update(folders)
      .set(updateData)
      .where(eq(folders.id, folderId))
      .returning()

    if (!updatedFolder) {
      return NextResponse.json(
        { error: "Folder not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(updatedFolder)
  } catch (error) {
    console.error("Error updating folder:", error)
    return NextResponse.json(
      { error: "Failed to update folder" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request, { params }: { params: Params }) {
  try {
    const { id } = await params
    const folderId = parseInt(id, 10)

    if (isNaN(folderId)) {
      return NextResponse.json(
        { error: "Invalid folder ID" },
        { status: 400 }
      )
    }

    await db
      .update(feeds)
      .set({ folderId: null, updatedAt: new Date() })
      .where(eq(feeds.folderId, folderId))

    const [deletedFolder] = await db
      .delete(folders)
      .where(eq(folders.id, folderId))
      .returning()

    if (!deletedFolder) {
      return NextResponse.json(
        { error: "Folder not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting folder:", error)
    return NextResponse.json(
      { error: "Failed to delete folder" },
      { status: 500 }
    )
  }
}
