"use client"

import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function Header() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b px-4 lg:px-6"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "color-mix(in srgb, var(--background) 85%, transparent)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-sans" style={{ color: "var(--muted-foreground)" }}>Crawl</span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium"
          style={{
            backgroundColor: "rgba(97, 114, 94, 0.1)",
            color: "#61725e",
          }}
        >
          <span className="inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "#61725e" }} />
          Healthy
        </div>
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            style={{ color: "var(--muted-foreground)" }}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        )}
      </div>
    </header>
  )
}
