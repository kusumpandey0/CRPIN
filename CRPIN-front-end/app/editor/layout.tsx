"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

export default function EditorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check if user is authenticated and has editor role
    const authToken = localStorage.getItem("authToken")
    const userRole = localStorage.getItem("userRole")

    const isAuth = !!authToken && (userRole === "editor" || userRole === "admin")
    setIsAuthenticated(isAuth)

    if (!isAuth) {
      // Redirect to login page with a return URL
      router.push(`/login?returnUrl=${encodeURIComponent(pathname)}`)
    } else {
      setLoading(false)
    }
  }, [router, pathname])

  // Show nothing while checking authentication to prevent flashing of editor content
  if (loading || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b bg-white p-4 dark:bg-gray-900">
        <h1 className="text-xl font-bold">Editor Dashboard</h1>
      </header>
      <main className="flex-1 overflow-auto p-4">{children}</main>
    </div>
  )
}
