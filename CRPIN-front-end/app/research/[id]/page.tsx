"use client"

import React, { useState, useEffect } from "react"
import { ArrowLeft, Calendar, Clock, Share2, BookOpen, Users, Tag } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { usePublicationHooks } from "@/react-query/usePublication"



export default function publicationPage({ params }: { params: Promise<{ id: string }> }) {
  const{ id:publicationId} = React.use(params)
  const [activeTab, setActiveTab] = useState("abstract")

const {data:publicationData,isFetching}=usePublicationHooks().useFetchPublicationById(publicationId)
const publication=publicationData?.data

console.log(publication)

  if (isFetching) {
    return (
      <div className="container py-16">
        <div className="animate-pulse">
          <div className="h-8 w-1/2 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-1/4 bg-gray-200 rounded mb-8"></div>
          <div className="h-64 bg-gray-200 rounded mb-8"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-3/4 bg-gray-200 rounded mb-8"></div>
        </div>
      </div>
    )
  }

  if (!publication) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Publication not found</h1>
          <p className="mb-6">The publication you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link href="/research">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Research
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  // const relatedPublications = publication.relatedPublications
  //   .map((relId: number) => publicationsData.find((pub) => pub.id === relId))
  //   .filter(Boolean)

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {publication?.types}
                </Badge>
               {publication?.categories?.map((category:any) =>  <Badge variant="outline"> {category.name}</Badge>)}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">{publication.title}</h1>

              <p className="text-gray-600 mb-4">By {publication?.authors?.join(',')}</p>

              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(publication?.createdAt).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {publication?.readTime}
                </div>
                <div className="flex items-center">
                  <BookOpen className="h-4 w-4 mr-1" />
                  {publication?.types}
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  Academic
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
              <TabsList className="grid grid-cols-3 md:grid-cols-6 w-full">
                <TabsTrigger value="abstract">Abstract</TabsTrigger>
                <TabsTrigger value="introduction">Introduction</TabsTrigger>
                <TabsTrigger value="methodology">Methodology</TabsTrigger>
                <TabsTrigger value="findings">Findings</TabsTrigger>
                <TabsTrigger value="discussion">Discussion</TabsTrigger>
                <TabsTrigger value="conclusion">Conclusion</TabsTrigger>
              </TabsList>

              <TabsContent value="abstract" className="mt-6">
                <div className="prose max-w-none">
                  <p>{publication.abstract}</p>
                </div>
              </TabsContent>

              <TabsContent value="introduction" className="mt-6">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{publication?.introduction}</p>
                </div>
              </TabsContent>

              <TabsContent value="methodology" className="mt-6">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{publication?.methodology}</p>
                </div>
              </TabsContent>

              <TabsContent value="findings" className="mt-6">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{publication?.findings}</p>
                </div>
              </TabsContent>

              <TabsContent value="discussion" className="mt-6">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{publication?.discussion}</p>
                </div>
              </TabsContent>

              <TabsContent value="conclusion" className="mt-6">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{publication?.conclusion}</p>
                </div>
              </TabsContent>
            </Tabs>

            <div className="border-t pt-8 mt-8">
              <h3 className="text-xl font-bold mb-4">References</h3>
              <div className="prose max-w-none">
                <p className="whitespace-pre-line">{publication?.references?.map((ref: any) => ref.name).join(', ')}</p>
              </div>
            </div>

            <div className="border-t pt-8 mt-8">
              <h3 className="text-xl font-bold mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {publication?.tags?.map((tag: any, index: number) => (
                  <Badge key={index} variant="outline" className="bg-gray-100">
                    <Tag className="h-3 w-3 mr-1" />
                    {tag.name}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="border-t pt-8 mt-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Share this publication</h3>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>

          <div className="lg:w-1/3">
            {/* <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4">Related Publications</h3>
                <div className="space-y-4">
                  {relatedPublications.map((relPub: any) => (
                    <div key={relPub.id} className="border-b pb-4 last:border-0">
                      <Link href={`/research/${relPub.id}`} className="block hover:text-primary transition-colors">
                        <span className="text-xs text-gray-500 mb-1 block">
                          {relPub.type} • {relPub.date}
                        </span>
                        <span className="font-medium">{relPub.title}</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card> */}

            <Card className="mt-6">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4">About the Authors</h3>
                <div className="space-y-4">
                  {publication?.authors?.map((author: string, index: number) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                        {author.trim().charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{author}</p>
                        <p className="text-sm text-gray-500">Researcher</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
