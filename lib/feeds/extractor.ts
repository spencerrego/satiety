import { extract } from "@extractus/article-extractor"

export interface ExtractedArticle {
  title?: string
  author?: string
  content?: string
  description?: string
  image?: string
  publishedAt?: Date
  source?: string
  url?: string
}

export async function extractArticleContent(url: string): Promise<ExtractedArticle | null> {
  const article = await extract(url, {}, {
    headers: {
      "User-Agent": "Satiety/1.0 (RSS Reader)",
    },
  })

  if (!article) {
    return null
  }

  return {
    title: article.title ?? undefined,
    author: article.author ?? undefined,
    content: article.content ?? undefined,
    description: article.description ?? undefined,
    image: article.image ?? undefined,
    publishedAt: article.published ? new Date(article.published) : undefined,
    source: article.source ?? undefined,
    url: article.url ?? undefined,
  }
}
