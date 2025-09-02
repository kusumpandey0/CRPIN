"use client"

import { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, FileText, Linkedin, Mail, MapPin, Twitter } from "lucide-react"
import { useParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { teamMemberHooks } from "@/react-query/useTeamMember"

// Define TypeScript interface for team member data
interface TeamMemberData {
  name: string
  role: string
  photoUrl?: string
  expertise?: string[]
  fullBio?: string
  educations?: string[]
  publications?: string[]
  projects?: string[]
  location?: string
  email?: string
  linkedInUrl?: string
  twitterUrl?: string
}

export default function TeamMemberPage() {
  const params = useParams()
  const slug = params.slug as string
const teamMemberHook=teamMemberHooks();
  // Fetch team member by slug
  const { data: teamMember, isFetching } = teamMemberHook.useFetchSingleTeamMember(slug)
  console.log(teamMember)

  if (isFetching) {
    return (
      <div className="container mx-auto py-16">
        <div className="flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      </div>
    )
  }

  if (!teamMember || !teamMember.data) {
    return (
      <div className="container mx-auto py-16">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Team Member not found</h1>
          <p className="mt-4">The team member you are looking for does not exist.</p>
          <Button asChild className="mt-8">
            <Link href="/team">Back to Team</Link>
          </Button>
        </div>
      </div>
    )
  }

  const member= teamMember.data
console.log(member);
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative">
        <div className="relative h-[40vh] md:h-[50vh] w-full overflow-hidden">
          <Image
            src={member.photoUrl || "/images/placeholder.jpg"}
            alt={member.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"></div>
        </div>
        <div className="container relative z-10 -mt-24">
          <div className="bg-background rounded-xl shadow-lg p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold">{member.name}</h1>
                <p className="text-xl text-primary mt-1">{member.role}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <Tabs defaultValue="overview">
                  <TabsList className="mb-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="education">Education</TabsTrigger>
                    <TabsTrigger value="publications">Publications</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <div className="flex flex-wrap gap-2 mb-4">
                        {Array.isArray(member.expertise) &&
                          member.expertise.map((skill, index) => (
                            <Badge key={index} variant="outline">
                              {skill}
                            </Badge>
                          ))}
                      </div>

                      {member.fullBio &&
                        member.fullBio.split("\n\n").map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="education" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <h3 className="text-xl font-bold mb-3">Education</h3>
                      <ul className="space-y-4">
                        {Array.isArray(member.educations) &&
                          member.educations.map((edu, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <Calendar className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                              <span>Degree:{edu?.degree}</span>
                              <span>Institution:{edu?.institution}</span>
                              <span>Year:{edu?.year}</span>
                            </li>
                          ))}
                      </ul>

                      <h3 className="mt-8 text-xl font-bold mb-3">Projects</h3>
                      <div className="grid gap-4 md:grid-cols-2">
                        {Array.isArray(member.projects) &&
                          member.projects.map((project, index) => (
                            <Card key={index}>
                              <CardContent className="p-4">
                                <h3 className="font-semibold">{project.name}</h3>
                                <h4 className="text-sm text-muted-foreground">{project.location}</h4>
                                <h4 className="text-sm text-muted-foreground">{project.year}</h4>
                              </CardContent>
                            </Card>
                          ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="publications" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <h3 className="text-xl font-bold mb-3">Publications</h3>
                      <ul className="space-y-4">
                        {Array.isArray(member.publications) &&
                          member.publications.map((pub, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <FileText className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                              <span>{pub.title}</span>
                              <span>{pub.journal}</span>
                              <span>{pub.year}</span>
                            </li>
                          ))}
                      </ul>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              <div>
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-medium mb-2">Contact Information</h3>
                      <div className="space-y-3 texted-sm">
                        {member.location && (
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-1 h-5 w-5 flex-shrink-0 text-gray-500" />
                            <span>{member.location}</span>
                          </div>
                        )}
                        {member.email && (
                          <div className="flex items-start gap-2">
                            <Mail className="mt-1 h-5 w-5 flex-shrink-0 text-gray-500" />
                            <Link
                              href={`mailto:${member.email}`}
                              className="text-primary hover:underline"
                            >
                              {member.email}
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Social Media</h3>
                      <div className="flex gap-2">
                        {member.linkedInUrl && (
                          <Button variant="outline" size="icon" asChild>
                            <Link href={member.linkedInUrl} target="_blank">
                              <Linkedin className="h-4 w-4" />
                              <span className="sr-only">LinkedIn</span>
                            </Link>
                          </Button>
                        )}
                        {member.twitterUrl && (
                          <Button variant="outline" size="icon" asChild>
                            <Link href={member.twitterUrl} target="_blank">
                              <Twitter className="h-4 w-4" />
                              <span className="sr-only">Twitter</span>
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Areas of Expertise</h3>
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(member.expertise) &&
                          member.expertise.map((skill, index) => (
                            <Badge key={index} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Team Members - Commented out until data is provided */}
      {/*
      <section className="py-16">
        <div className="container">
          <h2 className="text-2xl font-bold mb-6">Other Team Members</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* TODO: Fetch related team members from backend or provide teamMembers data *//*}
            {teamMembers && Object.entries(teamMembers)
              .filter(([key]) => key !== slug)
              .slice(0, 3)
              .map(([key, relatedMember]: [string, TeamMemberData]) => (
                <Card key={key} className="overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Image
                      src={relatedMember.photoUrl || "/images/placeholdegr.jp"}
                      alt={relatedMember.name}
                      width={600}
                      height={450}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2">{relatedMember.name}</h3>
                    <p className="text-primary mb-4">{relatedMember.role}</p>
                    <Link href={`/team/${key}`}>
                      <Button variant="outline" size="sm">
                        View Profile
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      </section>
      */}
    </div>
  )
}
