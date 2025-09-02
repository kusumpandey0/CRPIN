"use client"

import React, { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { usePublicationHooks } from "@/react-query/usePublication"
import Loading from "./loading"
import toast from "react-hot-toast"

export default function EditPublicationPage() {
  const router = useRouter()
  const { id: publicationId } = useParams<{ id: string }>()

  // Fetching publication data by id
  const { data: publication, isFetching } = usePublicationHooks().useFetchPublicationById(publicationId)
  console.log(publication);

  // For updating publication
  const { mutate: updatePublication, isPending } = usePublicationHooks().useUpdatePublication()

  const [activeTab, setActiveTab] = useState("basic")

  const [formData, setFormData] = useState({
    title: "",
    types: "",
    category: "",
    authors: "",
    abstract: "",
    introduction: "",
    methodology: "",
    findings: "",
    discussion: "",
    conclusion: "",
    pdfUrl: "",
    doi: "",
    journal: "",
    volume: "",
    issue: "",
    pages: "",
    publisher: "",
    keywords: "",
  })

  const [references, setReferences] = useState<{ name: string }[]>([])
  const [newReference, setNewReference] = useState("")
  const [tags, setTags] = useState<{ id: number, name: string }[]>([])
  const [newTag, setNewTag] = useState("")
  console.log(tags)

  // Inserting data into formData, references, and tags after fetched
  useEffect(() => {
    if (publication?.data) {
      setFormData({
        title: publication.data.title || "",
        types: publication.data.types || "",
        category: publication.data.categories.map((category: any) => category.name)?.join(",") || "",
        authors: Array.isArray(publication.data.authors)
          ? publication.data.authors?.join(",")
          : publication.data.authors || "",
        abstract: publication.data.abstract || "",
        introduction: publication.data.introduction || "",
        methodology: publication.data.methodology || "",
        findings: publication.data.findings || "",
        discussion: publication.data.discussion || "",
        conclusion: publication.data.conclusion || "",
        pdfUrl: publication.data.pdfUrl || "",
        doi: publication.data.doi || "",
        journal: publication.data.journal || "",
        volume: publication.data.volume || "",
        issue: publication.data.issue || "",
        pages: publication.data.pages || "",
        publisher: publication.data.publisher || "",
        keywords: Array.isArray(publication.data.keywords)
          ? publication.data.keywords?.join(", ")
          : publication.data.keywords || "",
      })

      // Set references
      if (publication.data.references && Array.isArray(publication.data.references)) {
        setReferences(
          publication.data.references.map((ref: any) => ({
            name: ref.name || String(ref),
          }))
        )
      }

      // Set tags
      if (publication.data.tags && Array.isArray(publication.data.tags)) {
        setTags(
          publication.data.tags.map((tag: any, index: number) => ({
            id: index + 1,
            name: tag.name || String(tag),
          }))
        )
      }
    }
  }, [publication])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const addReference = () => {
    if (newReference.trim()) {
      setReferences((prev) => [...prev, { name: newReference.trim() }])
      setNewReference("")
    }
  }

  const removeReference = (index: number) => {
    setReferences((prev) => prev.filter((_, i) => i !== index))
  }

  const addTag = () => {
    if (newTag.trim() !== "") {
      setTags((prev) => [...prev, { id: prev.length + 1, name: newTag.trim() }])
      setNewTag("")
    }
  }

  const removeTag = (id: number) => {
    setTags((prev) => prev.filter((tag) => tag.id !== id))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Combine form data
    const finalFormData = {
      title: formData.title,
      abstract: formData.abstract,
      introduction: formData.introduction,
      methodology: formData.methodology,
      findings: formData.findings,
      discussion: formData.discussion,
      conclusion: formData.conclusion,
      pdfUrl: formData.pdfUrl,
      doi: formData.doi,
      journal: formData.journal,
      volume: formData.volume,
      issue: formData.issue,
      pages: formData.pages,
      publisher: formData.publisher,
      keywords: formData.keywords,
      authors: formData.authors,
      types: formData.types,
      categories: formData.category,
      references,
      tags
    }
    console.log(finalFormData)
    updatePublication(
      { id: publicationId, data: finalFormData },
      {
        onSuccess: (data) => {
          toast.success(data.message || "Publication updated successfully")
          router.push("/admin/publications")
        },
        onError: (error: any) => {
          console.error("updatePublication error", error)
          toast.error(error.message || "Failed to update publication")
        },
      }
    )
  }

  if (isFetching) {
    return <Loading />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Publication</h1>
        <Button
          variant="outline"
          onClick={() => router.push("/admin/publications")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Publications
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            type="button"
            className={`px-4 py-2 font-medium ${activeTab === "basic" ? "border-b-2 border-primary" : ""}`}
            onClick={() => setActiveTab("basic")}
          >
            Basic Information
          </button>
          <button
            type="button"
            className={`px-4 py-2 font-medium ${activeTab === "content" ? "border-b-2 border-primary" : ""}`}
            onClick={() => setActiveTab("content")}
          >
            Content
          </button>
          <button
            type="button"
            className={`px-4 py-2 font-medium ${activeTab === "metadata" ? "border-b-2 border-primary" : ""}`}
            onClick={() => setActiveTab("metadata")}
          >
            Metadata
          </button>
          <button
            type="button"
            className={`px-4 py-2 font-medium ${activeTab === "references" ? "border-b-2 border-primary" : ""}`}
            onClick={() => setActiveTab("references")}
          >
            References
          </button>
        </div>

        {/* Basic Information Tab */}
        {activeTab === "basic" && (
          <Card>
            <CardHeader>
              <CardTitle>Publication Information</CardTitle>
              <CardDescription>Edit basic information about your publication.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Publication Title <span className="text-red-500">*</span>
                  </Label>
                  <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="types">
                    Type <span className="text-red-500">*</span>
                  </Label>
                  <Select key={formData.types} value={formData.types} onValueChange={(value) => handleSelectChange("types", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="research paper">Research Paper</SelectItem>
                      <SelectItem value="policy brief">Policy Brief</SelectItem>
                      <SelectItem value="white paper">White Paper</SelectItem>
                      <SelectItem value="report">Report</SelectItem>
                      <SelectItem value="case study">Case Study</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Input id="category" name="category" value={formData.category} onChange={handleChange} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="authors">
                    Authors <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="authors"
                    name="authors"
                    value={formData.authors}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Author1, Author2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Content Tab */}
        {activeTab === "content" && (
          <Card>
            <CardHeader>
              <CardTitle>Publication Content</CardTitle>
              <CardDescription>Edit the detailed content of your publication.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="abstract">
                    Abstract <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="abstract"
                    name="abstract"
                    value={formData.abstract}
                    onChange={handleChange}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="introduction">Introduction</Label>
                  <Textarea
                    id="introduction"
                    name="introduction"
                    value={formData.introduction}
                    onChange={handleChange}
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="methodology">Methodology</Label>
                  <Textarea
                    id="methodology"
                    name="methodology"
                    value={formData.methodology}
                    onChange={handleChange}
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="findings">Findings</Label>
                  <Textarea
                    id="findings"
                    name="findings"
                    value={formData.findings}
                    onChange={handleChange}
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="discussion">Discussion</Label>
                  <Textarea
                    id="discussion"
                    name="discussion"
                    value={formData.discussion}
                    onChange={handleChange}
                    rows={6}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="conclusion">Conclusion</Label>
                  <Textarea
                    id="conclusion"
                    name="conclusion"
                    value={formData.conclusion}
                    onChange={handleChange}
                    rows={6}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Metadata Tab */}
        {activeTab === "metadata" && (
          <Card>
            <CardHeader>
              <CardTitle>Publication Metadata</CardTitle>
              <CardDescription>Edit additional metadata about your publication.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pdfUrl">PDF URL</Label>
                  <Input
                    id="pdfUrl"
                    name="pdfUrl"
                    value={formData.pdfUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/publication.pdf"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doi">DOI</Label>
                  <Input
                    id="doi"
                    name="doi"
                    value={formData.doi}
                    onChange={handleChange}
                    placeholder="e.g., 10.1000/xyz123"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="journal">Journal/Publication</Label>
                  <Input
                    id="journal"
                    name="journal"
                    value={formData.journal}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="volume">Volume</Label>
                  <Input
                    id="volume"
                    name="volume"
                    value={formData.volume}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="issue">Issue</Label>
                  <Input
                    id="issue"
                    name="issue"
                    value={formData.issue}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pages">Pages</Label>
                  <Input
                    id="pages"
                    name="pages"
                    value={formData.pages}
                    onChange={handleChange}
                    placeholder="e.g., 123-145"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="publisher">Publisher</Label>
                  <Input
                    id="publisher"
                    name="publisher"
                    value={formData.publisher}
                    onChange={handleChange}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keywords">Keywords</Label>
                  <Input
                    id="keywords"
                    name="keywords"
                    value={formData.keywords}
                    onChange={handleChange}
                    placeholder="e.g., healthcare, policy, innovation"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* References Tab */}
        {activeTab === "references" && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>References</CardTitle>
                <CardDescription>Edit references cited in your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {references.map((ref, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                      >
                        {ref.name}
                        <button
                          type="button"
                          onClick={() => removeReference(index)}
                          className="ml-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <Label htmlFor="newReference">Reference</Label>
                        <Input
                          id="newReference"
                          value={newReference}
                          onChange={(e) => setNewReference(e.target.value)}
                          placeholder="Add a reference citation"
                          className="rounded-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={addReference}
                        variant="outline"
                        className="mt-4 rounded-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Reference
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Tags</CardTitle>
                <CardDescription>Edit tags to categorize your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                      >
                        {tag.name}
                        <button
                          type="button"
                          onClick={() => removeTag(tag.id)}
                          className="ml-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <Label htmlFor="newTag">Tag</Label>
                        <Input
                          id="newTag"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Add a tag (e.g., healthcare, policy)"
                          className="rounded-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={addTag}
                        variant="outline"
                        className="mt-4 rounded-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Tag
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/publications")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} className="flex items-center gap-2">
            {isPending ? "Saving..." : "Save Publication"}
            {!isPending && <Save className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  )
}