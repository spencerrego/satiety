import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getArticles } from "@/lib/db/queries/articles"
import { getFolderById } from "@/lib/db/queries/feeds"
import { getUserPrefs } from "@/lib/db/queries/user-prefs"
import { FeedPageClient } from "@/components/feed-page-client"

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  const folderId = parseInt(id, 10)
  
  if (isNaN(folderId)) {
    return { title: "Folder Not Found" }
  }

  const folder = await getFolderById(folderId)
  
  return {
    title: folder?.name ?? "Folder",
  }
}

export default async function FolderPage({ params }: { params: Params }) {
  const { id } = await params
  const folderId = parseInt(id, 10)

  if (isNaN(folderId)) {
    notFound()
  }

  const folder = await getFolderById(folderId)

  if (!folder) {
    notFound()
  }

  const prefs = await getUserPrefs()
  const articles = await getArticles({ folderId, hideShorts: prefs.hideShorts })

  return (
    <FeedPageClient
      title={folder.name}
      articles={articles}
      folderId={folderId}
      emptyMessage={`No articles in ${folder.name}`}
      emptyAction="Articles from feeds in this folder will appear here"
    />
  )
}
