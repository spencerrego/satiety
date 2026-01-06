import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { folders, feeds, articles } from "@/lib/db/schema"
import { eq, sql, max } from "drizzle-orm"

export async function GET() {
  try {
    const allFolders = await db
      .select({
        id: folders.id,
        name: folders.name,
        icon: folders.icon,
        color: folders.color,
        position: folders.position,
        createdAt: folders.createdAt,
        updatedAt: folders.updatedAt,
        unreadCount: sql<number>`
          coalesce(
            (select count(*) from ${articles}
             inner join ${feeds} on ${feeds.id} = ${articles.feedId}
             where ${feeds.folderId} = ${folders.id} and ${articles.isRead} = false),
            0
          )
        `.mapWith(Number),
      })
      .from(folders)
      .orderBy(folders.position, folders.name)

    return NextResponse.json(allFolders)
  } catch (error) {
    console.error("Error fetching folders:", error)
    return NextResponse.json(
      { error: "Failed to fetch folders" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, icon, color } = body as { name: string; icon?: string; color?: string }

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      )
    }

    const [maxPosition] = await db
      .select({ maxPos: max(folders.position) })
      .from(folders)

    const nextPosition = (maxPosition?.maxPos ?? -1) + 1

    const [newFolder] = await db
      .insert(folders)
      .values({
        name,
        icon: icon ?? null,
        color: color ?? null,
        position: nextPosition,
      })
      .returning()

    return NextResponse.json(newFolder, { status: 201 })
  } catch (error) {
    console.error("Error creating folder:", error)
    return NextResponse.json(
      { error: "Failed to create folder" },
      { status: 500 }
    )
  }
}
