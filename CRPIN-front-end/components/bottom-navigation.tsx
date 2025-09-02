"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Calendar, FileText, Grid, Home, ImageIcon } from "lucide-react"
import { useTheme } from "@/components/theme-provider"

export function BottomNavigation() {
  const pathname = usePathname()
  const { theme } = useTheme()

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true
    if (path !== "/" && pathname.startsWith(path)) return true
    return false
  }

  return (
    <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background border-t md:hidden transition-colors">
      <div className="grid h-full grid-cols-5">
        <Link href="/" className="flex flex-col items-center justify-center">
          <Home className={`h-5 w-5 transition-colors ${isActive("/") ? "text-primary" : "text-muted-foreground"}`} />
          <span
            className={`text-xs mt-1 transition-colors ${isActive("/") ? "text-primary font-medium" : "text-muted-foreground"}`}
          >
            Home
          </span>
        </Link>
        <Link href="/projects" className="flex flex-col items-center justify-center">
          <Grid
            className={`h-5 w-5 transition-colors ${isActive("/projects") ? "text-primary" : "text-muted-foreground"}`}
          />
          <span
            className={`text-xs mt-1 transition-colors ${isActive("/projects") ? "text-primary font-medium" : "text-muted-foreground"}`}
          >
            Projects
          </span>
        </Link>
        <Link href="/research" className="flex flex-col items-center justify-center">
          <FileText
            className={`h-5 w-5 transition-colors ${isActive("/research") ? "text-primary" : "text-muted-foreground"}`}
          />
          <span
            className={`text-xs mt-1 transition-colors ${isActive("/research") ? "text-primary font-medium" : "text-muted-foreground"}`}
          >
            Research
          </span>
        </Link>
        <Link href="/events" className="flex flex-col items-center justify-center">
          <Calendar
            className={`h-5 w-5 transition-colors ${isActive("/events") ? "text-primary" : "text-muted-foreground"}`}
          />
          <span
            className={`text-xs mt-1 transition-colors ${isActive("/events") ? "text-primary font-medium" : "text-muted-foreground"}`}
          >
            Events
          </span>
        </Link>
        <Link href="/gallery" className="flex flex-col items-center justify-center">
          <ImageIcon
            className={`h-5 w-5 transition-colors ${isActive("/gallery") ? "text-primary" : "text-muted-foreground"}`}
          />
          <span
            className={`text-xs mt-1 transition-colors ${isActive("/gallery") ? "text-primary font-medium" : "text-muted-foreground"}`}
          >
            Gallery
          </span>
        </Link>
      </div>
    </div>
  )
}
