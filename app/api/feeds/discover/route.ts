import { NextResponse } from "next/server"
import { discoverFeed } from "@/lib/feeds/discover"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { url } = body as { url: string }

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      )
    }

    const discovered = await discoverFeed(url)

    return NextResponse.json(discovered)
  } catch (error) {
    console.error("Error discovering feed:", error)

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Failed to discover feed" },
      { status: 500 }
    )
  }
}
