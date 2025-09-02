"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { ArrowLeft, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"

interface DownloadItem {
  id: number
  title: string
  description: string
  category: string
  fileType: string
  fileSize: string
  date: string
}

export default function EditDownloadPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [downloadType, setDownloadType] = useState<"resource" | "form">("resource")
  const [isLoading, setIsLoading] = useState(true)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    fileType: "PDF",
    fileSize: "",
    date: "",
    file: null as File | null,
  })

  // Load download data
  useEffect(() => {
    const id = Number(params.id)
    if (isNaN(id)) {
      toast({
        title: "Invalid download ID",
        description: "Could not find the specified download.",
        variant: "destructive",
      })
      router.push("/admin/downloads")
      return
    }

    // Try to find in resources first
    const resourcesData = localStorage.getItem("adminResources")
    if (resourcesData) {
      const resources = JSON.parse(resourcesData)
      const resource = resources.find((r: DownloadItem) => r.id === id)
      if (resource) {
        setFormData({
          title: resource.title,
          description: resource.description,
          category: resource.category,
          fileType: resource.fileType,
          fileSize: resource.fileSize,
          date: resource.date,
          file: null,
        })
        setDownloadType("resource")
        setIsLoading(false)
        return
      }
    }

    // If not found in resources, try forms
    const formsData = localStorage.getItem("adminForms")
    if (formsData) {
      const forms = JSON.parse(formsData)
      const form = forms.find((f: DownloadItem) => f.id === id)
      if (form) {
        setFormData({
          title: form.title,
          description: form.description,
          category: form.category,
          fileType: form.fileType,
          fileSize: form.fileSize,
          date: form.date,
          file: null,
        })
        setDownloadType("form")
        setIsLoading(false)
        return
      }
    }

    // If not found in either
    toast({
      title: "Download not found",
      description: "Could not find the specified download.",
      variant: "destructive",
    })
    router.push("/admin/downloads")
  }, [params.id, router, toast])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData((prev) => ({
        ...prev,
        file,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        fileType: file.name.split(".").pop()?.toUpperCase() || "PDF",
      }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const id = Number(params.id)
      // Get existing data from localStorage
      const storageKey = downloadType === "resource" ? "adminResources" : "adminForms"
      const existingData = localStorage.getItem(storageKey)
      const parsedData = existingData ? JSON.parse(existingData) : []

      // Find and update the item
      const updatedData = parsedData.map((item: DownloadItem) => {
        if (item.id === id) {
          return {
            ...item,
            title: formData.title,
            description: formData.description,
            category: formData.category,
            fileType: formData.fileType,
            fileSize: formData.fileSize,
            // Keep the original date unless explicitly changed
            date: formData.date || item.date,
          }
        }
        return item
      })

      // Save to localStorage
      localStorage.setItem(storageKey, JSON.stringify(updatedData))

      toast({
        title: "Download updated successfully",
        description: `The ${downloadType} has been updated.`,
      })

      // Redirect back to downloads page
      router.push("/admin/downloads")
    } catch (error) {
      toast({
        title: "Error updating download",
        description: "There was a problem updating the download. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-lg">Loading download information...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Edit Download</h1>
          <p className="text-muted-foreground">Update the details for this downloadable item</p>
        </div>
        <Button variant="outline" onClick={() => router.push("/admin/downloads")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Downloads
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Download Information</CardTitle>
          <CardDescription>Edit the details for this downloadable item</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label>Download Type</Label>
                <RadioGroup
                  value={downloadType}
                  className="flex gap-4 mt-2"
                  onValueChange={(value) => setDownloadType(value as "resource" | "form")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="resource" id="resource" />
                    <Label htmlFor="resource">Resource</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="form" id="form" />
                    <Label htmlFor="form">Form</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Enter download title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleSelectChange("category", value)}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {downloadType === "resource" ? (
                        <>
                          <SelectItem value="Guides">Guides</SelectItem>
                          <SelectItem value="Templates">Templates</SelectItem>
                          <SelectItem value="Toolkits">Toolkits</SelectItem>
                          <SelectItem value="Handbooks">Handbooks</SelectItem>
                        </>
                      ) : (
                        <SelectItem value="Forms">Forms</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Enter a brief description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fileType">File Type</Label>
                  <Select value={formData.fileType} onValueChange={(value) => handleSelectChange("fileType", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select file type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="DOCX">DOCX</SelectItem>
                      <SelectItem value="XLSX">XLSX</SelectItem>
                      <SelectItem value="PPTX">PPTX</SelectItem>
                      <SelectItem value="ZIP">ZIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fileSize">File Size</Label>
                  <Input
                    id="fileSize"
                    name="fileSize"
                    placeholder="e.g., 2.4 MB"
                    value={formData.fileSize}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Replace File (Optional)</Label>
                <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pt-5 pb-6">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer rounded-md bg-white font-medium text-primary hover:text-primary/90 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2"
                      >
                        <span>Upload a file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PDF, DOCX, XLSX, PPTX up to 10MB</p>
                    {formData.file && (
                      <p className="text-sm text-primary font-medium mt-2">Selected: {formData.file.name}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => router.push("/admin/downloads")}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Download"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
