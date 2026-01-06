export interface OpmlFeed {
  title: string
  xmlUrl: string
  htmlUrl?: string
  type?: string
}

export interface OpmlFolder {
  name: string
  feeds: OpmlFeed[]
}

export interface ParsedOpml {
  title?: string
  folders: OpmlFolder[]
  feeds: OpmlFeed[]
}

export function parseOpml(content: string): ParsedOpml {
  const parser = new DOMParser()
  const doc = parser.parseFromString(content, "text/xml")

  const parseError = doc.querySelector("parsererror")
  if (parseError) {
    throw new Error("Invalid OPML format")
  }

  const opml = doc.querySelector("opml")
  if (!opml) {
    throw new Error("Not a valid OPML document")
  }

  const title = doc.querySelector("head > title")?.textContent ?? undefined

  const folders: OpmlFolder[] = []
  const feeds: OpmlFeed[] = []

  const body = doc.querySelector("body")
  if (!body) {
    return { title, folders, feeds }
  }

  const outlines = body.querySelectorAll(":scope > outline")

  for (const outline of outlines) {
    const xmlUrl = outline.getAttribute("xmlUrl")
    const text = outline.getAttribute("text") ?? outline.getAttribute("title") ?? "Untitled"

    if (xmlUrl) {
      feeds.push({
        title: text,
        xmlUrl,
        htmlUrl: outline.getAttribute("htmlUrl") ?? undefined,
        type: outline.getAttribute("type") ?? undefined,
      })
    } else {
      const folderFeeds: OpmlFeed[] = []
      const childOutlines = outline.querySelectorAll(":scope > outline")

      for (const child of childOutlines) {
        const childXmlUrl = child.getAttribute("xmlUrl")
        if (childXmlUrl) {
          folderFeeds.push({
            title: child.getAttribute("text") ?? child.getAttribute("title") ?? "Untitled",
            xmlUrl: childXmlUrl,
            htmlUrl: child.getAttribute("htmlUrl") ?? undefined,
            type: child.getAttribute("type") ?? undefined,
          })
        }
      }

      if (folderFeeds.length > 0) {
        folders.push({
          name: text,
          feeds: folderFeeds,
        })
      }
    }
  }

  return { title, folders, feeds }
}

export function parseOpmlFromString(content: string): ParsedOpml {
  if (typeof DOMParser === "undefined") {
    return parseOpmlServer(content)
  }
  return parseOpml(content)
}

function parseOpmlServer(content: string): ParsedOpml {
  const folders: OpmlFolder[] = []
  const feeds: OpmlFeed[] = []

  const titleMatch = content.match(/<title>([^<]+)<\/title>/i)
  const title = titleMatch?.[1]

  const outlineRegex = /<outline\s+([^>]+)(?:\/>|>[\s\S]*?<\/outline>)/gi
  const bodyMatch = content.match(/<body>([\s\S]*)<\/body>/i)

  if (!bodyMatch) {
    return { title, folders, feeds }
  }

  const bodyContent = bodyMatch[1]

  const topLevelOutlines = bodyContent.match(/<outline\s+[^>]*(?:\/>|>[\s\S]*?<\/outline>)/gi) ?? []

  for (const outline of topLevelOutlines) {
    const xmlUrlMatch = outline.match(/xmlUrl=["']([^"']+)["']/i)
    const textMatch = outline.match(/(?:text|title)=["']([^"']+)["']/i)

    if (xmlUrlMatch) {
      const htmlUrlMatch = outline.match(/htmlUrl=["']([^"']+)["']/i)
      const typeMatch = outline.match(/type=["']([^"']+)["']/i)

      feeds.push({
        title: textMatch?.[1] ?? "Untitled",
        xmlUrl: xmlUrlMatch[1],
        htmlUrl: htmlUrlMatch?.[1],
        type: typeMatch?.[1],
      })
    } else if (textMatch) {
      const folderFeeds: OpmlFeed[] = []
      const nestedOutlines = outline.match(/<outline\s+[^>]*xmlUrl=["'][^"']+["'][^>]*\/?>/gi) ?? []

      for (const nested of nestedOutlines) {
        const nestedXmlUrl = nested.match(/xmlUrl=["']([^"']+)["']/i)
        const nestedText = nested.match(/(?:text|title)=["']([^"']+)["']/i)
        const nestedHtmlUrl = nested.match(/htmlUrl=["']([^"']+)["']/i)
        const nestedType = nested.match(/type=["']([^"']+)["']/i)

        if (nestedXmlUrl) {
          folderFeeds.push({
            title: nestedText?.[1] ?? "Untitled",
            xmlUrl: nestedXmlUrl[1],
            htmlUrl: nestedHtmlUrl?.[1],
            type: nestedType?.[1],
          })
        }
      }

      if (folderFeeds.length > 0) {
        folders.push({
          name: textMatch[1],
          feeds: folderFeeds,
        })
      }
    }
  }

  return { title, folders, feeds }
}
