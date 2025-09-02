"use client"

import { useState } from "react"
import { Search, ArrowRight } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// Import useTheme hook to verify theme context is accessible
import { useTheme } from "@/components/theme-provider"
import { usePublicationHooks } from "@/react-query/usePublication"
import { CardSkeleton } from "@/components/ui/CardSkeleton"


// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function ResearchPage() {
  // Access the theme context
  const { theme } = useTheme()

  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")


  const {data:publicationsData,isFetching}=usePublicationHooks().useFetchPublications(1,10);
  const publications=publicationsData?.data || [];
  console.log(publications);

  // Filter publications based on search term and filters
  const filteredPublications = publications.filter((pub:any) => {
    const matchesSearch =
      pub.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pub.authors.join(",").toLowerCase().includes(searchTerm.toLowerCase()) ||
      pub.abstract.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || pub.category === categoryFilter
    const matchesType = typeFilter === "all" || pub.type === typeFilter

    return matchesSearch && matchesCategory && matchesType
  })

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Research & Publications</h1>
            <p className="mt-6 text-lg text-gray-600">
              Access our research papers, policy briefs, and other publications on key policy issues
            </p>
          </div>
        </div>
      </section>

      {/* Publications Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <Tabs defaultValue="publications" className="w-full">
            <div className="flex justify-center">
              <TabsList className="mb-8">
                <TabsTrigger value="publications">Publications</TabsTrigger>
                <TabsTrigger value="working-papers">Working Papers</TabsTrigger>
                <TabsTrigger value="policy-briefs">Policy Briefs</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="publications" className="mt-0">
              <div className="mb-8 grid gap-6 md:grid-cols-3">
                <div>
                  <Label htmlFor="search" className="mb-2 block">
                    Search
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      id="search"
                      type="search"
                      placeholder="Search by title, author..."
                      className="pl-8"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="category" className="mb-2 block">
                    Category
                  </Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="Digital Governance">Digital Governance</SelectItem>
                      <SelectItem value="Sustainable Development">Sustainable Development</SelectItem>
                      <SelectItem value="Climate Policy">Climate Policy</SelectItem>
                      <SelectItem value="Economic Policy">Economic Policy</SelectItem>
                      <SelectItem value="Urban Development">Urban Development</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="type" className="mb-2 block">
                    Type
                  </Label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="Research Paper">Research Paper</SelectItem>
                      <SelectItem value="Policy Brief">Policy Brief</SelectItem>
                      <SelectItem value="White Paper">White Paper</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {isFetching?Array(3).fill(0).map((_,i)=><CardSkeleton/>):filteredPublications.length > 0 ? (
                  filteredPublications.map((publication:any) => (
                    <Card key={publication.id} className="transition-all hover:shadow-md">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                            {publication.types}
                          </span>
                          <span className="text-sm text-gray-500">{new Date(publication.createdAt).toLocaleDateString()}</span>
                        </div>
                        <CardTitle className="mt-2 line-clamp-2 text-xl">{publication.title}</CardTitle>
                        <CardDescription>By {publication.authors.join(", ")}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="line-clamp-3 text-gray-600">{publication.abstract}</p>
                      </CardContent>
                      <CardFooter className="flex justify-end p-6 pt-0">
                        <Link href={`/research/${publication._id}`}>
                          <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            Read Full Article <ArrowRight className="ml-1 h-4 w-4" />
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-lg text-gray-600">No publications found matching your search criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setCategoryFilter("all")
                        setTypeFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="working-papers" className="mt-0">
              <div className="py-12 text-center">
                <p className="text-lg text-gray-600">Working papers will be available soon.</p>
              </div>
            </TabsContent>

            <TabsContent value="policy-briefs" className="mt-0">
              <div className="py-12 text-center">
                <p className="text-lg text-gray-600">Policy briefs will be available soon.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Research Areas Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Research Areas</h2>
            <p className="mt-4 text-lg text-gray-600">Explore our key research areas and thematic focus</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Sustainable Development",
                description:
                  "Research on policies and strategies for achieving sustainable development goals, with a focus on balancing economic, social, and environmental dimensions.",
              },
              {
                title: "Digital Governance",
                description:
                  "Examining the implications of digital technologies for governance, public service delivery, and citizen engagement.",
              },
              {
                title: "Climate Policy",
                description:
                  "Analyzing climate change policies, adaptation strategies, and their impact on communities and economies.",
              },
              {
                title: "Urban Development",
                description:
                  "Research on sustainable urban planning, smart cities, and innovative approaches to addressing urban challenges.",
              },
              {
                title: "Social Policy",
                description:
                  "Examining policies related to education, healthcare, social protection, and their impact on social equity and inclusion.",
              },
              {
                title: "Economic Policy",
                description:
                  "Analyzing economic policies and their implications for growth, employment, inequality, and sustainable development.",
              },
            ].map((area, index) => (
              <Card key={index} className="transition-all hover:shadow-md">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold">{area.title}</h3>
                  <p className="mt-2 text-gray-600">{area.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
