"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Calendar,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PenSquare,
  Plus,
  Settings,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function EditorDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar for mobile */}
      <div
        className={`fixed inset-0 z-50 bg-black/80 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-600 text-white">
              <PenSquare className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">Editor Dashboard</span>
          </div>
          <button
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="p-4">
          <div className="mb-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Main</p>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/editor/dashboard"
                  className="flex items-center gap-3 rounded-md bg-teal-50 px-3 py-2 text-teal-600 transition-colors hover:bg-teal-100"
                >
                  <LayoutDashboard className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/editor/posts"
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <MessageSquare className="h-5 w-5" />
                  <span>My Posts</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/editor/events"
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <Calendar className="h-5 w-5" />
                  <span>My Events</span>
                </Link>
              </li>
            </ul>
          </div>
          <div className="mb-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Settings</p>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/editor/settings"
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100"
                >
                  <Settings className="h-5 w-5" />
                  <span>Account Settings</span>
                </Link>
              </li>
            </ul>
          </div>
          <div className="mt-auto pt-6">
            <Link
              href="/login"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-gray-700 transition-colors hover:bg-gray-100"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-white px-4 lg:px-6">
          <button
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="relative ml-auto mr-4 w-full max-w-xs">
            <Input
              type="search"
              placeholder="Search..."
              className="w-full rounded-md border border-gray-300 bg-white pl-8 text-sm"
            />
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" className="hidden md:flex">
              <Plus className="mr-2 h-4 w-4" /> New Post
            </Button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                <span className="text-sm font-medium">JD</span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium">Dr. Jane Doe</p>
                <p className="text-xs text-gray-500">Editor</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-2xl font-bold">Editor Dashboard</h1>
              <p className="text-gray-500">Manage your content</p>
            </div>
            <div className="flex gap-2">
              <Link href="/editor/new-post">
                <Button className="bg-teal-600 hover:bg-teal-700">
                  <Plus className="mr-2 h-4 w-4" /> Create New Post
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">My Posts</p>
                    <p className="text-3xl font-bold">12</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-gray-600">
                  <span>8 published, 4 drafts</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Views</p>
                    <p className="text-3xl font-bold">5,280</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-green-600">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-1 h-4 w-4"
                  >
                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                    <polyline points="16 7 22 7 22 13"></polyline>
                  </svg>
                  <span>12% increase this month</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Comments</p>
                    <p className="text-3xl font-bold">48</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-gray-600">
                  <span>6 new comments to moderate</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Posts */}
          <Card className="mb-6">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle>Recent Posts</CardTitle>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>
              <CardDescription>Your recently published and draft posts</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    {
                      title: "Telemedicine: Reaching the Unreachable",
                      status: "Published",
                      views: 1245,
                      date: "April 10, 2024",
                    },
                    {
                      title: "The Impact of Clean Water on Community Health",
                      status: "Published",
                      views: 982,
                      date: "March 22, 2024",
                    },
                    {
                      title: "Mental Health Support in Crisis Situations",
                      status: "Draft",
                      views: 0,
                      date: "May 18, 2024",
                    },
                    {
                      title: "Nutrition Programs for Children in Developing Countries",
                      status: "Draft",
                      views: 0,
                      date: "May 15, 2024",
                    },
                    {
                      title: "Vaccine Distribution Challenges in Remote Areas",
                      status: "Published",
                      views: 756,
                      date: "February 28, 2024",
                    },
                  ].map((post, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{post.title}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            post.status === "Published" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {post.status}
                        </span>
                      </TableCell>
                      <TableCell>{post.views.toLocaleString()}</TableCell>
                      <TableCell>{post.date}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <PenSquare className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4 w-4"
                            >
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            <span className="sr-only">View</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Content Calendar */}
          <Card>
            <CardHeader>
              <CardTitle>Content Calendar</CardTitle>
              <CardDescription>Upcoming scheduled posts and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    title: "World Health Day Campaign",
                    type: "Blog Post",
                    date: "June 10, 2024",
                    status: "Scheduled",
                  },
                  {
                    title: "Medical Volunteer Recruitment",
                    type: "Event",
                    date: "June 15, 2024",
                    status: "Scheduled",
                  },
                  {
                    title: "Healthcare Access Report",
                    type: "Publication",
                    date: "June 22, 2024",
                    status: "Draft",
                  },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          item.type === "Blog Post"
                            ? "bg-teal-100 text-teal-700"
                            : item.type === "Event"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.type === "Blog Post" ? (
                          <MessageSquare className="h-5 w-5" />
                        ) : item.type === "Event" ? (
                          <Calendar className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{item.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span>{item.type}</span>
                          <span>•</span>
                          <span>{item.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.status === "Scheduled" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status}
                      </span>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <PenSquare className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                <Plus className="mr-2 h-4 w-4" /> Add to Calendar
              </Button>
            </CardFooter>
          </Card>
        </main>
      </div>
    </div>
  )
}
