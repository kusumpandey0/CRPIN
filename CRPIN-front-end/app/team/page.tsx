"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Linkedin, Mail, Twitter } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTheme } from "@/components/theme-provider"
import { teamMemberHooks } from "@/react-query/useTeamMember"
import { useState } from "react"

export default function TeamPage() {
    const [page,setPage]=useState(1);
    const [limit,setLimit]=useState(10);
  // Add this line to access the theme context
  const { theme } = useTheme()
const teamMemberHook=teamMemberHooks();
 const [categoryFilter, setCategoryFilter] = useState("leadership");
  //for fetching teamMembers
  const{data:teamMembers,isFetching} = teamMemberHook.useFetchTeamMember(page,limit,categoryFilter);
  
  
const handleNextPage=()=>{
    if (teamMembers?.pagination?.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePreviousPage=()=>{
    if (teamMembers?.pagination?.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }
   // Component to render when no team members are found
  const NoTeamMembers = ({ category }: { category: string }) => (
    <div className="text-center py-8">
      <p className="text-lg text-gray-600">No {category} found.</p>
    </div>
  )
  // Make sure all buttons and content use theme variables
  // Update the hero section gradient
  const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

  const filteredLeaders = teamMembers?.data?.filter((member) => member.categories[0].name === "leadership")
  const filteredStaff = teamMembers?.data?.filter((member) => member.categories[0].name === "staff")
  const filteredAdvisors = teamMembers?.data?.filter((member) => member.categories[0].name=== "advisors")
  const filteredResearchers = teamMembers?.data?.filter((member) => member.categories[0].name === "researchers")

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Our Team</h1>
            <p className="mt-6 text-lg text-gray-600">
              Meet the dedicated healthcare experts behind CRPIN's medical research and policy work
            </p>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <Tabs defaultValue="leadership" className="w-full" >
            <div className="flex justify-center">
              <TabsList className="mb-16 flex-wrap justify-center gap-2 sm:mb-8">
                <TabsTrigger value="leadership" className="mb-2" onClick={()=>setCategoryFilter("leadership")}>
                  Leadership
                </TabsTrigger>
                <TabsTrigger value="researchers" className="mb-2" onClick={()=>setCategoryFilter("researchers")}>
                  Medical Researchers
                </TabsTrigger>
                <TabsTrigger value="staff" className="mb-2" onClick={()=>setCategoryFilter("staff")}>
                  Staff
                </TabsTrigger>
                <TabsTrigger value="advisors" className="mb-2" onClick={()=>setCategoryFilter("advisors")}>
                  Medical Advisory Board
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="leadership" className="mt-0 pt-4">
              {isFetching ? (
                <div className="text-center py-8">
                  <p className="text-lg text-gray-600">Loading...</p>
                </div>
              ) : filteredLeaders?.length  ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filteredLeaders?.map((member: any, index: any) => (
                    <Card key={index} className="overflow-hidden">
                      <Link href={`/team/${member._id}`} className="block overflow-hidden">
                        <div className="aspect-square overflow-hidden">
                          <Image
                            src={member.photoUrl || "/placeholder.svg"}
                            alt={member.name}
                            width={400}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      </Link>
                      <CardContent className="flex flex-col p-6 h-[400px]">
                        <div>
                          <Link href={`/team/${member._id}`} className="hover:underline">
                            <h3 className="text-xl font-bold">{member.name}</h3>
                          </Link>
                          <p className="text-primary">{member.role}</p>
                          <div className="mt-4 h-[180px] overflow-y-auto">
                            <p className="text-gray-600">{member.shortBio}</p>
                          </div>
                        </div>
                        <div className="mt-auto pt-4">
                          <div className="flex gap-2 mb-4">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member?.linkedInUrl || "#"} target="_blank">
                                <Linkedin className="h-4 w-4" />
                                <span className="sr-only">LinkedIn</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member.twitterUrl || "#"} target="_blank">
                                <Twitter className="h-4 w-4" />
                                <span className="sr-only">Twitter</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={`mailto:${member.email}`}>
                                <Mail className="h-4 w-4" />
                                <span className="sr-only">Email</span>
                              </Link>
                            </Button>
                          </div>
                          <Link href={`/team/${member._id}`}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                              Learn More <ArrowRight className="ml-1 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <NoTeamMembers category="leadership team members" />
              )}
            </TabsContent>

            <TabsContent value="researchers" className="mt-0 pt-4">
              {isFetching ? (
                <div className="text-center py-8">
                  <p className="text-lg text-gray-600">Loading...</p>
                </div>
              ) : filteredResearchers?.length  ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filteredResearchers?.map((member: any, index: any) => (
                    <Card key={index} className="overflow-hidden">
                      <Link href={`/team/${member._id}`} className="block overflow-hidden">
                        <div className="aspect-square overflow-hidden">
                          <Image
                            src={member.photoUrl || "/placeholder.svg"}
                            alt={member.name}
                            width={400}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      </Link>
                      <CardContent className="flex flex-col p-6 h-[400px]">
                        <div>
                          <Link href={`/team/${member._id}`} className="hover:underline">
                            <h3 className="text-xl font-bold">{member.name}</h3>
                          </Link>
                          <p className="text-primary">{member.role}</p>
                          <div className="mt-4 h-[180px] overflow-y-auto">
                            <p className="text-gray-600">{member.shortBio}</p>
                          </div>
                        </div>
                        <div className="mt-auto pt-4">
                          <div className="flex gap-2 mb-4">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member?.linkedInUrl || "#"} target="_blank">
                                <Linkedin className="h-4 w-4" />
                                <span className="sr-only">LinkedIn</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member.twitterUrl || "#"} target="_blank">
                                <Twitter className="h-4 w-4" />
                                <span className="sr-only">Twitter</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={`mailto:${member.email}`}>
                                <Mail className="h-4 w-4" />
                                <span className="sr-only">Email</span>
                              </Link>
                            </Button>
                          </div>
                          <Link href={`/team/${member._id}`}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                              Learn More <ArrowRight className="ml-1 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <NoTeamMembers category="researchers" />
              )}
            </TabsContent>

            <TabsContent value="staff" className="mt-0 pt-4">
              {isFetching ? (
                <div className="text-center py-8">
                  <p className="text-lg text-gray-600">Loading...</p>
                </div>
              ) : filteredStaff?.length  ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filteredStaff.map((member: any, index: any) => (
                    <Card key={index} className="overflow-hidden">
                      <Link href={`/team/${member._id}`} className="block overflow-hidden">
                        <div className="aspect-square overflow-hidden">
                          <Image
                            src={member.photoUrl || "/placeholder.svg"}
                            alt={member.name}
                            width={400}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      </Link>
                      <CardContent className="flex flex-col p-6 h-[400px]">
                        <div>
                          <Link href={`/team/${member._id}`} className="hover:underline">
                            <h3 className="text-xl font-bold">{member.name}</h3>
                          </Link>
                          <p className="text-primary">{member.role}</p>
                          <div className="mt-4 h-[180px] overflow-y-auto">
                            <p className="text-gray-600">{member.shortBio}</p>
                          </div>
                        </div>
                        <div className="mt-auto pt-4">
                          <div className="flex gap-2 mb-4">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member?.linkedInUrl || "#"} target="_blank">
                                <Linkedin className="h-4 w-4" />
                                <span className="sr-only">LinkedIn</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={`mailto:${member.email}`}>
                                <Mail className="h-4 w-4" />
                                <span className="sr-only">Email</span>
                              </Link>
                            </Button>
                          </div>
                          <Link href={`/team/${member._id}`}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                              Learn More <ArrowRight className="ml-1 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <NoTeamMembers category="staff members" />
              )}
            </TabsContent>

            <TabsContent value="advisors" className="mt-0 pt-4">
              {isFetching ? (
                <div className="text-center py-8">
                  <p className="text-lg text-gray-600">Loading...</p>
                </div>
              ) : filteredAdvisors?.length ?(
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {filteredAdvisors.map((member: any, index: any) => (
                    <Card key={index} className="overflow-hidden">
                      <Link href={`/team/${member._id}`} className="block overflow-hidden">
                        <div className="aspect-square overflow-hidden">
                          <Image
                            src={member.photoUrl || "/placeholder.svg"}
                            alt={member.name}
                            width={400}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        </div>
                      </Link>
                      <CardContent className="flex flex-col p-6 h-[400px]">
                        <div>
                          <Link href={`/team/${member._id}`} className="hover:underline">
                            <h3 className="text-xl font-bold">{member.name}</h3>
                          </Link>
                          <p className="text-primary">{member.role}</p>
                          <div className="mt-4 h-[180px] overflow-y-auto">
                            <p className="text-gray-600">{member.fullBio}</p>
                          </div>
                        </div>
                        <div className="mt-auto pt-4">
                          <div className="flex gap-2 mb-4">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member?.linkedInUrl || "#"} target="_blank">
                                <Linkedin className="h-4 w-4" />
                                <span className="sr-only">LinkedIn</span>
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                              asChild
                            >
                              <Link href={member.twitterUrl || "#"} target="_blank">
                                <Twitter className="h-4 w-4" />
                                <span className="sr-only">Twitter</span>
                              </Link>
                            </Button>
                          </div>
                          <Link href={`/team/${member._id}`}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                              Learn More <ArrowRight className="ml-1 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <NoTeamMembers category="advisors" />
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
<section className=" py-16 m-4 md:py-24 flex justify-end">{/* Pagination Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!teamMembers?.pagination?.hasPrevious || isFetching}
              onClick={handlePreviousPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Previous
            </Button>
            <div className="flex justify-end items-center gap-2">
              {Array.from(
                { length: teamMembers?.pagination?.totalPages || 1 },
                (_, i) => i + 1
              ).map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setPage(pageNum);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={
                    page === pageNum
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : "border-teal-600 text-teal-600 hover:bg-teal-50"
                  }
                >
                  {pageNum}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={!teamMembers?.pagination?.hasNext || isFetching}
              onClick={handleNextPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Next
            </Button>
          </div></section>
      {/* Join Us Section */}
      <section className="bg-blue-600 py-16 text-white md:py-24">
        <div className="container text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Join Our Medical Team</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
            We're always looking for talented healthcare professionals who are passionate about medical research and
            health policy innovation. Explore our current opportunities and join us in our mission to improve global
            health.
          </p>
          <div className="mt-8">
            <Link href="/careers">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90" size="lg">
                View Medical Positions
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}