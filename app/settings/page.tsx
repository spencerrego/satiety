"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeftIcon, LoaderIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ImportOpmlDialog } from "@/components/import-opml-dialog"
import { ManageFeedsDialog } from "@/components/manage-feeds-dialog"

interface UserPrefs {
  id: number
  theme: string
  defaultView: string
  readingView: string
  hideShorts: boolean
  createdAt: string
  updatedAt: string
}

export default function SettingsPage() {
  const router = useRouter()
  const [prefs, setPrefs] = React.useState<UserPrefs | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    async function loadPrefs() {
      try {
        const response = await fetch("/api/user-prefs")
        if (response.ok) {
          const data = await response.json()
          setPrefs(data)
        }
      } catch (error) {
        console.error("Failed to load preferences:", error)
        toast.error("Failed to load preferences")
      } finally {
        setIsLoading(false)
      }
    }
    loadPrefs()
  }, [])

  const updatePref = React.useCallback(async (key: string, value: string | boolean) => {
    if (!prefs) return

    setIsSaving(true)
    const previousValue = prefs[key as keyof UserPrefs]
    setPrefs({ ...prefs, [key]: value } as UserPrefs)

    try {
      const response = await fetch("/api/user-prefs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      })

      if (response.ok) {
        toast.success("Preference saved")
        if (key === "theme" && typeof value === "string") {
          document.documentElement.classList.remove("light", "dark")
          if (value === "system") {
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
              ? "dark"
              : "light"
            document.documentElement.classList.add(systemTheme)
          } else {
            document.documentElement.classList.add(value)
          }
        }
      } else {
        throw new Error("Failed to save")
      }
    } catch (error) {
      console.error("Failed to save preference:", error)
      setPrefs({ ...prefs, [key]: previousValue as string })
      toast.error("Failed to save preference")
    } finally {
      setIsSaving(false)
    }
  }, [prefs])

  const handleImportComplete = React.useCallback(() => {
    router.refresh()
    toast.success("OPML import complete")
  }, [router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoaderIcon className="size-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/inbox">
            <ArrowLeftIcon className="size-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Settings</h1>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize how Satiety looks on your device
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Theme</Label>
                <p className="text-sm text-muted-foreground">
                  Select your preferred color theme
                </p>
              </div>
              <Select
                value={prefs?.theme ?? "dark"}
                onValueChange={(value) => updatePref("theme", value)}
                disabled={isSaving}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reading Preferences</CardTitle>
            <CardDescription>
              Configure your reading experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Default View</Label>
                <p className="text-sm text-muted-foreground">
                  The view shown when you open the app
                </p>
              </div>
              <Select
                value={prefs?.defaultView ?? "inbox"}
                onValueChange={(value) => updatePref("defaultView", value)}
                disabled={isSaving}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inbox">Inbox</SelectItem>
                  <SelectItem value="all">All Articles</SelectItem>
                  <SelectItem value="starred">Starred</SelectItem>
                  <SelectItem value="read-later">Read Later</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Reading Mode</Label>
                <p className="text-sm text-muted-foreground">
                  How articles are displayed when opened
                </p>
              </div>
              <Select
                value={prefs?.readingView ?? "panel"}
                onValueChange={(value) => updatePref("readingView", value)}
                disabled={isSaving}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="panel">Side Panel</SelectItem>
                  <SelectItem value="modal">Full Screen</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Hide YouTube Shorts</Label>
                <p className="text-sm text-muted-foreground">
                  Filter out short-form videos from YouTube feeds
                </p>
              </div>
              <Switch
                checked={prefs?.hideShorts ?? true}
                onCheckedChange={(checked) => updatePref("hideShorts", checked)}
                disabled={isSaving}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Feed Management</CardTitle>
            <CardDescription>
              Edit, organize, or remove your RSS feeds
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Manage Feeds</Label>
                <p className="text-sm text-muted-foreground">
                  Rename, move, or delete feeds
                </p>
              </div>
              <ManageFeedsDialog />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Import & Export</CardTitle>
            <CardDescription>
              Import feeds from other RSS readers or export your data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Import OPML</Label>
                <p className="text-sm text-muted-foreground">
                  Import feeds and folders from an OPML file
                </p>
              </div>
              <ImportOpmlDialog onImportComplete={handleImportComplete} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
