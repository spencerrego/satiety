"use client"

import * as React from "react"

type ReadingMode = "panel" | "modal"

interface ReadingModeContextValue {
  mode: ReadingMode
  setMode: (mode: ReadingMode) => void
  toggleMode: () => void
}

const ReadingModeContext = React.createContext<ReadingModeContextValue | null>(null)

const STORAGE_KEY = "satiety-reading-mode"

interface ReadingModeProviderProps {
  children: React.ReactNode
  defaultMode?: ReadingMode
}

export function ReadingModeProvider({
  children,
  defaultMode = "panel",
}: ReadingModeProviderProps) {
  const [mode, setModeState] = React.useState<ReadingMode>(defaultMode)

  React.useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "panel" || stored === "modal") {
      setModeState(stored)
    }
  }, [])

  const setMode = React.useCallback((newMode: ReadingMode) => {
    setModeState(newMode)
    localStorage.setItem(STORAGE_KEY, newMode)
  }, [])

  const toggleMode = React.useCallback(() => {
    setMode(mode === "panel" ? "modal" : "panel")
  }, [mode, setMode])

  const value = React.useMemo(
    () => ({ mode, setMode, toggleMode }),
    [mode, setMode, toggleMode]
  )

  return (
    <ReadingModeContext.Provider value={value}>
      {children}
    </ReadingModeContext.Provider>
  )
}

export function useReadingMode() {
  const context = React.useContext(ReadingModeContext)
  if (!context) {
    throw new Error("useReadingMode must be used within ReadingModeProvider")
  }
  return context
}
