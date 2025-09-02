"use client"

import { useState } from "react"
import { Download, FileText, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock data for resources
const resources = [
  {
    id: 1,
    title: "Sustainable Urban Development Guide",
    description: "A comprehensive guide to sustainable urban development practices and policies.",
    fileType: "PDF",
    fileSize: "2.4 MB",
    category: "Guides",
    date: "May 2023",
  },
  {
    id: 2,
    title: "Digital Governance Framework Template",
    description: "A template for developing digital governance frameworks for public institutions.",
    fileType: "DOCX",
    fileSize: "1.8 MB",
    category: "Templates",
    date: "April 2023",
  },
  {
    id: 3,
    title: "Climate Policy Analysis Toolkit",
    description: "A toolkit for analyzing climate policies and their impacts on communities and economies.",
    fileType: "PDF",
    fileSize: "3.2 MB",
    category: "Toolkits",
    date: "March 2023",
  },
  {
    id: 4,
    title: "Research Methodology Handbook",
    description: "A handbook on research methodologies for policy analysis and development.",
    fileType: "PDF",
    fileSize: "4.5 MB",
    category: "Handbooks",
    date: "February 2023",
  },
  {
    id: 5,
    title: "Policy Brief Template",
    description: "A template for creating effective policy briefs with examples and guidelines.",
    fileType: "DOCX",
    fileSize: "1.2 MB",
    category: "Templates",
    date: "January 2023",
  },
  {
    id: 6,
    title: "Community Engagement Toolkit",
    description: "A toolkit for effective community engagement in policy development and implementation.",
    fileType: "PDF",
    fileSize: "2.8 MB",
    category: "Toolkits",
    date: "December 2022",
  },
]

// Mock data for forms
const forms = [
  {
    id: 7,
    title: "Research Collaboration Request Form",
    description: "Form for requesting research collaboration with CRPIN.",
    fileType: "PDF",
    fileSize: "0.8 MB",
    category: "Forms",
    date: "May 2023",
  },
  {
    id: 8,
    title: "Volunteer Application Form",
    description: "Application form for volunteering with CRPIN.",
    fileType: "PDF",
    fileSize: "0.6 MB",
    category: "Forms",
    date: "April 2023",
  },
  {
    id: 9,
    title: "Event Registration Form",
    description: "Registration form for CRPIN events.",
    fileType: "PDF",
    fileSize: "0.5 MB",
    category: "Forms",
    date: "March 2023",
  },
]

// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function DownloadsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  // Filter resources based on search term and category
  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || resource.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  // Filter forms based on search term and category
  const filteredForms = forms.filter((form) => {
    const matchesSearch =
      form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || form.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Downloads</h1>
            <p className="mt-6 text-lg text-gray-600">
              Access and download resources, toolkits, templates, and forms to support your work
            </p>
          </div>
        </div>
      </section>

      {/* Downloads Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search resources..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Guides">Guides</SelectItem>
                  <SelectItem value="Templates">Templates</SelectItem>
                  <SelectItem value="Toolkits">Toolkits</SelectItem>
                  <SelectItem value="Handbooks">Handbooks</SelectItem>
                  <SelectItem value="Forms">Forms</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs defaultValue="resources" className="w-full">
            <div className="flex justify-center">
              <TabsList className="mb-8">
                <TabsTrigger value="resources">Resources</TabsTrigger>
                <TabsTrigger value="forms">Forms</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="resources" className="mt-0">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredResources.length > 0 ? (
                  filteredResources.map((resource) => (
                    <Card key={resource.id} className="transition-all hover:shadow-md">
                      <CardContent className="p-6">
                        {/* Update icon colors to use theme variables */}
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                            {resource.category}
                          </span>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <span>{resource.fileType}</span>
                            <span>•</span>
                            <span>{resource.fileSize}</span>
                          </div>
                        </div>
                        <CardTitle className="mb-2 text-xl">{resource.title}</CardTitle>
                        <CardDescription>{resource.description}</CardDescription>
                      </CardContent>
                      <CardFooter className="flex justify-between p-6 pt-0">
                        <span className="text-sm text-gray-500">{resource.date}</span>
                        {/* Update button colors to use theme variables */}
                        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-lg text-gray-600">No resources found matching your search criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setCategoryFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="forms" className="mt-0">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredForms.length > 0 ? (
                  filteredForms.map((form) => (
                    <Card key={form.id} className="transition-all hover:shadow-md">
                      <CardContent className="p-6">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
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
                            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                            <path d="M9 14h6"></path>
                            <path d="M9 10h6"></path>
                            <path d="M9 18h6"></path>
                          </svg>
                        </div>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                            {form.category}
                          </span>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <span>{form.fileType}</span>
                            <span>•</span>
                            <span>{form.fileSize}</span>
                          </div>
                        </div>
                        <CardTitle className="mb-2 text-xl">{form.title}</CardTitle>
                        <CardDescription>{form.description}</CardDescription>
                      </CardContent>
                      <CardFooter className="flex justify-between p-6 pt-0">
                        <span className="text-sm text-gray-500">{form.date}</span>
                        <Button className="bg-blue-600 hover:bg-blue-700">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-lg text-gray-600">No forms found matching your search criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setCategoryFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Request Resources Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Need Something Specific?</h2>
            <p className="mt-4 text-lg text-gray-600">
              If you can't find what you're looking for, we're here to help. Contact us to request specific resources or
              assistance.
            </p>
            <Button className="mt-8 bg-blue-600 hover:bg-blue-700">Contact Us</Button>
          </div>
        </div>
      </section>
    </div>
  )
}
