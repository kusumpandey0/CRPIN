"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Menu, Search, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AdminSidebar } from "@/components/admin/admin-sidebar"

export function AdminHeader() {
  const pathname = usePathname()
  const isAdminDashboard = pathname === "/admin" || pathname === "/admin/dashboard"

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden rounded-full">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="pr-0">
          <AdminSidebar />
        </SheetContent>
      </Sheet>
      <Link href="/admin/dashboard" className="flex items-center gap-2 md:gap-3">
        <span className="font-bold">CRPIN Admin</span>
      </Link>
      {!isAdminDashboard && (
        <div className="relative flex-1 md:grow-0 md:basis-1/3">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input type="search" placeholder="Search..." className="w-full rounded-full bg-background pl-8 md:w-full" />
        </div>
      )}
      <nav className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="icon" className="rounded-full">
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notifications</span>
        </Button>
        <Button variant="outline" size="icon" className="rounded-full">
          <User className="h-4 w-4" />
          <span className="sr-only">Account</span>
        </Button>
        <Button asChild className="hidden md:flex rounded-full bg-blue-600 hover:bg-blue-700">
          <Link href="/">View Website</Link>
        </Button>
      </nav>
    </header>
  )
}
