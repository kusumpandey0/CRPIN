"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"

type Theme = "blue" | "teal" | "purple" | "amber" | "rose"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const initialState: ThemeProviderState = {
  theme: "blue",
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({ children, defaultTheme = "blue", ...props }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme)
  const [mounted, setMounted] = useState(false)

  // Effect that runs only once on initial mount
  useEffect(() => {
    try {
      setMounted(true)

      // Try to get the theme from localStorage
      let savedTheme: Theme | null = null

      try {
        savedTheme = localStorage.getItem("theme") as Theme
      } catch (error) {
        console.error("Error accessing localStorage:", error)
      }

      if (savedTheme && ["blue", "teal", "purple", "amber", "rose"].includes(savedTheme)) {
        console.log(`ThemeProvider: Initializing with saved theme: ${savedTheme}`)
        setTheme(savedTheme)
      } else {
        console.log(`ThemeProvider: No valid saved theme found, using default: ${defaultTheme}`)
        // If no valid theme is found in localStorage, use the default theme
        setTheme(defaultTheme)
        // And save it to localStorage
        try {
          localStorage.setItem("theme", defaultTheme)
        } catch (error) {
          console.error("Error setting theme in localStorage:", error)
        }
      }
    } catch (error) {
      console.error("Error in theme initialization:", error)
      // Fallback to default theme if there's an error
      setTheme(defaultTheme)
    }
  }, [defaultTheme])

  // Effect to update DOM when theme changes
  useEffect(() => {
    if (!mounted) return

    try {
      const root = document.documentElement

      // First remove all theme classes
      root.classList.remove("theme-blue", "theme-teal", "theme-purple", "theme-amber", "theme-rose")

      // Then add the current theme class
      root.classList.add(`theme-${theme}`)

      // Store the theme preference in localStorage
      try {
        localStorage.setItem("theme", theme)
      } catch (error) {
        console.error("Error setting theme in localStorage:", error)
      }

      // For debugging
      console.log(`ThemeProvider: Theme changed to: ${theme}`)

      // Force update of all elements that depend on CSS variables
      try {
        document.body.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue(
          "--background",
        )
        setTimeout(() => {
          document.body.style.backgroundColor = ""
        }, 0)
      } catch (error) {
        console.error("Error updating background color:", error)
      }
    } catch (error) {
      console.error("Error updating theme:", error)
    }
  }, [theme, mounted])

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      console.log(`ThemeProvider: Setting theme to: ${newTheme}`)
      setTheme(newTheme)
    },
  }

  // Don't render anything until mounted to avoid hydration mismatch
  if (!mounted) {
    return <>{children}</>
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined) throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
