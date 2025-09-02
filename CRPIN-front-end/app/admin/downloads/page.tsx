"use client"

import { useState } from "react"
import Link from "next/link"
import { Download, FileText, Plus, Pencil, Trash2, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

// Mock data for resources - in a real app, this would come from a database
const initialResources = [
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
const initialForms = [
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

export default function AdminDownloadsPage() {
  // Initialize state from localStorage or use initial data
  const [resources, setResources] = useState(() => {
    if (typeof window !== "undefined") {
      const savedResources = localStorage.getItem("adminResources")
      return savedResources ? JSON.parse(savedResources) : initialResources
    }
    return initialResources
  })

  const [forms, setForms] = useState(() => {
    if (typeof window !== "undefined") {
      const savedForms = localStorage.getItem("adminForms")
      return savedForms ? JSON.parse(savedForms) : initialForms
    }
    return initialForms
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)
  const [deleteItemType, setDeleteItemType] = useState<"resource" | "form" | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const { toast } = useToast()

  // Save to localStorage whenever resources or forms change
  useState(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("adminResources", JSON.stringify(resources))
      localStorage.setItem("adminForms", JSON.stringify(forms))
    }
  })

  // Filter resources based on search term and category
  const filteredResources = resources.filter((resource:any) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || resource.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  // Filter forms based on search term and category
  const filteredForms = forms.filter((form:any) => {
    const matchesSearch =
      form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      form.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || form.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  // Handle delete confirmation
  const handleDeleteClick = (id: number, type: "resource" | "form") => {
    setDeleteItemId(id)
    setDeleteItemType(type)
    setIsDeleteDialogOpen(true)
  }

  // Handle actual deletion
  const handleDeleteConfirm = () => {
    if (deleteItemType === "resource" && deleteItemId) {
      const updatedResources = resources.filter((resource:any) => resource.id !== deleteItemId)
      setResources(updatedResources)
      localStorage.setItem("adminResources", JSON.stringify(updatedResources))
      toast({
        title: "Resource deleted",
        description: "The resource has been successfully deleted.",
      })
    } else if (deleteItemType === "form" && deleteItemId) {
      const updatedForms = forms.filter((form:any) => form.id !== deleteItemId)
      setForms(updatedForms)
      localStorage.setItem("adminForms", JSON.stringify(updatedForms))
      toast({
        title: "Form deleted",
        description: "The form has been successfully deleted.",
      })
    }

    setIsDeleteDialogOpen(false)
    setDeleteItemId(null)
    setDeleteItemType(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Downloads Management</h1>
          <p className="text-muted-foreground">Manage downloadable resources and forms for users</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/downloads/add">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add New Download
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search downloads..."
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
              filteredResources.map((resource:any) => (
                <Card key={resource.id} className="transition-all hover:shadow-md">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/admin/downloads/edit/${resource.id}`}>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(resource.id, "resource")}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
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
                  <CardFooter className="flex justify-between pt-0">
                    <span className="text-sm text-gray-500">{resource.date}</span>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Preview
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
              filteredForms.map((form:any) => (
                <Card key={form.id} className="transition-all hover:shadow-md">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/admin/downloads/edit/${form.id}`}>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(form.id, "form")}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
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
                  <CardFooter className="flex justify-between pt-0">
                    <span className="text-sm text-gray-500">{form.date}</span>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Preview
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this {deleteItemType}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
