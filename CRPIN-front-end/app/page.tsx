"use client"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Calendar, FileText, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card"
import { projectHooks } from "@/react-query/useProject"
import { useEffect, useState } from "react"
import { CardSkeleton } from "@/components/ui/CardSkeleton"
import { usePublicationHooks } from "@/react-query/usePublication"
import { useEventHooks } from "@/react-query/useEvent"
import { teamMemberHooks} from "@/react-query/useTeamMember"

export default function Home() {
  const projectHook=projectHooks();
  const teamMemberHook=teamMemberHooks();
  const {data,isFetching:isFetchingFeatured}=projectHook.useFetchFeaturedProjects(1);//for fetching Featured projects

  const {data:publicationData,isFetching:isFetchingPublications}=usePublicationHooks().useFetchPublications(1,3);//for fetching Publications
  const publications=publicationData?.data;

  const {data:eventsData,isFetching:isFetchingEvents}=useEventHooks().useFetchEvents(1,10);//for fetching Events
  const events=eventsData?.data;

  const {data:teamMembersData,isFetching:isFetchingTeamMembers}=teamMemberHook.useFetchTeamMember(1,4,"all");//for fetching teamMembers
  const teamMembers=teamMembersData?.data?.slice(0,4);
console.log(teamMembers)
  const featured=data?.data;
  const [featuredProject,setFeaturedProject]=useState<any[]>([]);
 useEffect(() => {
    setFeaturedProject(featured || []);
  }, [featured]);

  //filtered events for active and published only
  const filteredEvents=events?.filter((event:any)=>{
    return event.status==="active" || event.status==="published"
  })
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background to-muted py-20 md:py-32">
        <div className="container relative z-10">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div className="flex flex-col items-start">
              <div className="mb-6 inline-flex items-center rounded-full border bg-background/50 px-3 py-1 text-sm backdrop-blur">
                <span className="text-primary">Introducing our healthcare platform</span>
              </div>
              <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                Healthcare solutions for <span className="text-primary">everyone</span>
              </h1>
              <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                Dedicated to advancing research and innovation in healthcare policy development and implementation for
                sustainable development and social impact.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Button size="lg" className="px-8 bg-primary hover:bg-primary/90 text-primary-foreground">
                  Get Started
                </Button>
                <Button size="lg" variant="outline" className="gap-2">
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
                    className="h-5 w-5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polygon points="10 8 16 12 10 16 10 8" />
                  </svg>
                  Watch Demo
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="relative mx-auto aspect-square max-w-md overflow-hidden rounded-2xl bg-background p-4 shadow-xl md:p-8">
                <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary/20 blur-xl"></div>
                <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-primary/20 blur-xl"></div>
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-gradient-to-br from-muted/50 to-background">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Image
                      src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                      alt="Healthcare dashboard"
                      fill
                      className="object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
                    <div className="absolute bottom-8 left-8 right-8 rounded-lg bg-background/90 p-4 backdrop-blur">
                      <div className="mb-2 h-2 w-24 rounded-full bg-primary/20"></div>
                      <div className="mb-4 h-6 w-40 rounded-md bg-primary/20"></div>
                      <div className="flex gap-2">
                        <div className="h-8 w-20 rounded-md bg-primary/20"></div>
                        <div className="h-8 w-20 rounded-md bg-primary/20"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-6 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
              <div className="absolute -right-6 -top-6 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(0,0,0,0),rgba(0,0,0,0.03))]"></div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-foreground/10 to-transparent"></div>
      </section>

      {/* Featured Projects */}

    <section className="py-16 md:py-24">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-description">Explore our latest research and policy initiatives</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isFetchingFeatured?Array(3).fill(null).map((_,i)=><CardSkeleton key={i}/>):!featuredProject.length?<div></div>:featuredProject.map((project:any, index:any) => (
              <Card key={index} className="overflow-hidden card-hover">
                
                <div className="aspect-[4/3] overflow-hidden">
                  <Image
                    src={project.imageUrl || "/placeholder.svg"}
                    alt={project.title}
                    width={600}
                    height={450}
                    className="h-full w-full object-cover transition-transform hover:scale-105"
                  />
                </div>
                <CardContent className="p-6">
                  <CardTitle className="mb-2 text-xl">{project.title}</CardTitle>
                  <CardDescription className="mb-4">{project.shortDescription}</CardDescription>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Link href={`/projects/${project.slug}`}>
                    <Button variant="link" className="p-0 text-primary">
                      Learn More <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/projects">
              <Button variant="outline">View All Projects</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Publications */}
      <section className="bg-muted py-16 md:py-24">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="section-title">Latest Publications</h2>
            <p className="section-description">Access our recent research papers and policy briefs</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isFetchingPublications ? Array(3).fill(null).map((_,i)=><CardSkeleton key={i}/>):publications?.map((publication:any, index:any) => (
              <Card key={index} className="card-hover">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {publication.types}
                    </span>
                    <span className="text-sm text-muted-foreground">{new Date(publication.createdAt).toLocaleDateString()}</span>
                  </div>
                  <CardTitle className="mb-2 line-clamp-2 text-xl">{publication.title}</CardTitle>
                  <CardDescription className="mb-4">By {publication.authors.join(",")}</CardDescription>
                  <div className="flex items-center gap-2">
                    <Link href={`/research/${publication._id}`}> <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      Read Summary
                    </Button></Link>
                    <Button size="sm">Download PDF</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/research">
              <Button variant="outline">Browse All Publications</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="section-title">Upcoming Events</h2>
            <p className="section-description">Join us for our upcoming conferences, workshops, and seminars</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isFetchingEvents?Array(3).fill(null).map((_,i)=><CardSkeleton key={i}/>):filteredEvents?.map((event:any, index:any) => (
              <Card key={index} className="overflow-hidden card-hover">
                <div className="aspect-video overflow-hidden relative">
                  <Image src={event.imageUrl || "/placeholder.svg"} alt={event.title} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>{event.date}</span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <CardTitle className="text-xl font-bold">{event.title}</CardTitle>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span>{event.eventLocation}</span>
                  </div>
                  <CardDescription className="mt-4">{event.shortDescription}</CardDescription>
                </CardContent>
                <CardFooter className="flex justify-between p-6 pt-0">
                  <Link href={`/events/${event._id}`}><Button variant="outline" size="sm" >
                    Learn More
                  </Button></Link>
                 {event.status === "active" ? (
                <Link href={`/events/${event._id}`}>
              <Button size="sm" disabled={false}>Register Now</Button>
               </Link>
              ) : (
                <Button size="sm" disabled={true}>Comming Soon</Button>
                )}
                </CardFooter>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/events">
              <Button variant="outline">View All Events</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="bg-muted py-16 md:py-24">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="section-title">Our Team</h2>
            <p className="section-description">Meet the experts behind our research and policy work</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {isFetchingTeamMembers?Array(4).fill(null).map((_,i)=><CardSkeleton key={i}/>):teamMembers?.map((member, index) => (
              <div key={index} className="group text-center">
                <div className="relative mx-auto mb-4 h-48 w-48 overflow-hidden rounded-full">
                  <Image
                    src={member.photoUrl || "/placeholder.svg"}
                    alt={member.name}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <h3 className="text-xl font-bold">{member.name}</h3>
                <p className="text-muted-foreground">{member.role}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/team">
              <Button variant="outline">Meet Our Full Team</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
            alt="CTA background"
            fill
            priority
            sizes="100vw"
            className="object-cover brightness-[0.4]"
          />
        </div>
        <div className="container relative z-10 text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">Get Involved with CRPIN</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/90">
            Join us in our mission to develop innovative policy solutions for a better future. Volunteer, collaborate,
            or support our work.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/volunteer">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <Users className="mr-2 h-5 w-5" /> Volunteer with Us
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" className="w-full sm:w-auto">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
