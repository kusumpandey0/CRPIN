"use client"

import { useEffect, useState } from "react"
import { Check, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTheme } from "@/components/theme-provider"

const themes = [
  {
    name: "Blue",
    value: "blue",
    color: "#3b82f6",
  },
  {
    name: "Teal",
    value: "teal",
    color: "#14b8a6",
  },
  {
    name: "Purple",
    value: "purple",
    color: "#a855f7",
  },
  {
    name: "Amber",
    value: "amber",
    color: "#f59e0b",
  },
  {
    name: "Rose",
    value: "rose",
    color: "#f43f5e",
  },
]

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Only show the switcher after hydration to avoid UI flicker
  useEffect(() => {
    setMounted(true)
  }, [])

  // Apply forced theme synchronization
  const handleThemeChange = (newTheme: string) => {
    // Debug logging
    console.log(`ThemeSwitcher: Changing theme from ${theme} to ${newTheme}`)

    // Direct DOM manipulation for immediate effect - this helps with theme consistency
    document.documentElement.classList.remove("theme-blue", "theme-teal", "theme-purple", "theme-amber", "theme-rose")
    document.documentElement.classList.add(`theme-${newTheme}`)

    // Update the theme in the provider state
    setTheme(newTheme as any)

    // Also update localStorage directly
    localStorage.setItem("theme", newTheme)

    // Trigger a small CSS update to force components to recompute their styles
    document.body.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue("--background")
    setTimeout(() => {
      document.body.style.backgroundColor = ""
    }, 5)
  }

  // Don't render until after hydration to prevent mismatch
  if (!mounted) {
    return (
      <Button variant="outline" size="sm" className="h-8 gap-1">
        <div className="h-4 w-4 rounded-full bg-gray-200" />
        <span className="hidden md:inline">Theme</span>
        <ChevronDown className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1 border-primary/20 hover:border-primary">
          <div
            className="h-4 w-4 rounded-full"
            style={{
              backgroundColor: themes.find((t) => t.value === theme)?.color || themes[0].color,
            }}
          />
          <span className="hidden md:inline">Theme</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((t) => (
          <DropdownMenuItem
            key={t.value}
            onClick={() => handleThemeChange(t.value)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="h-4 w-4 rounded-full" style={{ backgroundColor: t.color }} />
            <span>{t.name}</span>
            {theme === t.value && <Check className="ml-auto h-4 w-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
