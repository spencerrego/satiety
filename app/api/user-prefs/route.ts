import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { userPrefs } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function GET() {
  try {
    const [prefs] = await db.select().from(userPrefs).limit(1)

    if (!prefs) {
      const [newPrefs] = await db
        .insert(userPrefs)
        .values({})
        .returning()
      return NextResponse.json(newPrefs)
    }

    return NextResponse.json(prefs)
  } catch (error) {
    console.error("Error fetching user prefs:", error)
    return NextResponse.json(
      { error: "Failed to fetch user preferences" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { theme, defaultView, readingView, hideShorts } = body as {
      theme?: string
      defaultView?: string
      readingView?: string
      hideShorts?: boolean
    }

    let [prefs] = await db.select().from(userPrefs).limit(1)

    if (!prefs) {
      const [newPrefs] = await db
        .insert(userPrefs)
        .values({})
        .returning()
      prefs = newPrefs
    }

    const updateData: {
      theme?: string
      defaultView?: string
      readingView?: string
      hideShorts?: boolean
      updatedAt: Date
    } = {
      updatedAt: new Date(),
    }

    if (theme !== undefined) {
      updateData.theme = theme
    }
    if (defaultView !== undefined) {
      updateData.defaultView = defaultView
    }
    if (readingView !== undefined) {
      updateData.readingView = readingView
    }
    if (hideShorts !== undefined) {
      updateData.hideShorts = hideShorts
    }

    const [updatedPrefs] = await db
      .update(userPrefs)
      .set(updateData)
      .where(eq(userPrefs.id, prefs.id))
      .returning()

    return NextResponse.json(updatedPrefs)
  } catch (error) {
    console.error("Error updating user prefs:", error)
    return NextResponse.json(
      { error: "Failed to update user preferences" },
      { status: 500 }
    )
  }
}
