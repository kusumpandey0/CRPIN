"use client"

import { useState } from "react"
import Link from "next/link"
import { Calendar, FileText, Heart, Home, Info, Mail, Menu, MessageSquare, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

export function MobileMenu() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-teal-600" />
              <span className="text-xl font-bold">MediCare NGO</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
          <nav className="flex-1 py-8">
            <ul className="grid gap-6">
              <li>
                <Link href="/" className="flex items-center gap-3 text-lg font-medium" onClick={() => setOpen(false)}>
                  <Home className="h-5 w-5 text-teal-600" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link
                  href="#events"
                  className="flex items-center gap-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  <Calendar className="h-5 w-5 text-teal-600" />
                  <span>Events</span>
                </Link>
              </li>
              <li>
                <Link
                  href="#research"
                  className="flex items-center gap-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  <FileText className="h-5 w-5 text-teal-600" />
                  <span>Research</span>
                </Link>
              </li>
              <li>
                <Link
                  href="#blog"
                  className="flex items-center gap-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  <MessageSquare className="h-5 w-5 text-teal-600" />
                  <span>Blog</span>
                </Link>
              </li>
              <li>
                <Link
                  href="#contact"
                  className="flex items-center gap-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  <Mail className="h-5 w-5 text-teal-600" />
                  <span>Contact</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="flex items-center gap-3 text-lg font-medium"
                  onClick={() => setOpen(false)}
                >
                  <Info className="h-5 w-5 text-teal-600" />
                  <span>About Us</span>
                </Link>
              </li>
            </ul>
          </nav>
          <div className="border-t pt-4 space-y-4">
            <Link href="/login" className="block w-full" onClick={() => setOpen(false)}>
              <Button variant="outline" className="w-full">
                Log In
              </Button>
            </Link>
            <Link href="/register" className="block w-full" onClick={() => setOpen(false)}>
              <Button className="w-full bg-teal-600 hover:bg-teal-700">Register</Button>
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
