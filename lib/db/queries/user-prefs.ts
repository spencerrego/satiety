import { db } from "@/lib/db"
import { userPrefs } from "@/lib/db/schema"

export interface UserPrefsData {
  id: number
  theme: string
  defaultView: string
  readingView: string
  hideShorts: boolean
  createdAt: Date
  updatedAt: Date
}

export async function getUserPrefs(): Promise<UserPrefsData> {
  const [prefs] = await db.select().from(userPrefs).limit(1)

  if (!prefs) {
    const [newPrefs] = await db
      .insert(userPrefs)
      .values({})
      .returning()
    return newPrefs
  }

  return prefs
}
