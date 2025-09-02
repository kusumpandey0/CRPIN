"use client"
import Image from "next/image"
import Link from "next/link"
import { Calendar, FileText, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { projectHooks } from "@/react-query/useProject"
import { use } from 'react';
interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export default function ProjectPage({ params }: ProjectPageProps) {
    const projectHook=projectHooks();
  const resolvedParams = use(params); // Unwrap the params Promise
  const slugUrl = resolvedParams.slug;
  const {data:Project,isFetching:isFetchingAllProjects}=projectHook.useFetchAllProjects(1,10);
  const projectsData=Project?.data;
  const {data:ProjectById,isFetching:isFetchingProjectById}=projectHook.useFetchProjectById(slugUrl);
  const project=ProjectById?.data;
  console.log(project)
 

  // If project not found, show a message
  if (!project) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-3xl font-bold mb-4">Project Not Found</h1>
        <p className="mb-8">The project you're looking for doesn't exist or has been removed.</p>
        <Link href="/projects">
          <Button>View All Projects</Button>
        </Link>
      </div>
    )
  }
  if(isFetchingProjectById){
    return <div>loading...</div>
  }
   if(isFetchingAllProjects){
    return <div>loading...</div>
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative">
        <div className="relative h-[40vh] md:h-[50vh] w-full overflow-hidden">
          <Image src={project.imageUrl || "/placeholder.svg"} alt={project.title} fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"></div>
        </div>
        <div className="container relative z-10 -mt-24">
          <div className="bg-background rounded-xl shadow-lg p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                {/* Remove the Back to Projects link */}
                <h1 className="text-3xl md:text-4xl font-bold">{project.title}</h1>
              </div>
              {/* Remove the Share and Support This Project buttons */}
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <Tabs defaultValue="overview">
                  <TabsList className="mb-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="projectGoals">Goals & Objectives</TabsTrigger>
                    <TabsTrigger value="impact">Impact</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <p className="text-lg">{project.description}</p>
                      <p>{project.fullDescription}</p>
                      <h3 className="font-bold mt-[10px]">Project Background</h3>
                      <p>{project.background}</p>
                      <h3 className="font-bold mt-[10px]">Methodology</h3>
                      <p>{project.methodology}</p>
                    </div>
                  </TabsContent>

                  <TabsContent value="projectGoals" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <h3 className="font-bold mt-[10px]">Project Goals</h3>
                      <ul>
                        {project.projectGoals.map((goal:any, index:any) => (
                          <li key={index}>{goal}</li>
                        ))}
                      </ul>

                      <h3 className="font-bold mt-[10px]">Project Objectives</h3>
                      <ul>
                        {project?.projectObjectives.map((objective:any, index:any) => (
                          <li key={index}>{objective}</li>
                        ))}
                      </ul>
                    </div>
                  </TabsContent>

                  <TabsContent value="impact" className="space-y-4">
                    <div className="prose max-w-none dark:prose-invert">
                      <h3 className="font-bold mt-[10px]">Expected Outcomes</h3>
                      <p>{project.impact}</p>

                      <h3 className="font-bold mt-[10px]">Success Metrics</h3>
                      <ul>
                        {project?.successMetrics?.map((metric:any, index:any) => (
                          <li key={index}>{metric}</li>
                        ))}
                      </ul>

                      <h3 className="font-bold mt-[10px]">Beneficiaries</h3>
                      <p>{project.beneficiaries}</p>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              <div>
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="font-medium mb-2">Project Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <span className="font-medium">{project.status}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Timeline:</span>
                          <span className="font-medium">{project.timeline}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Location:</span>
                          <span className="font-medium">{project.address}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Budget:</span>
                          <span className="font-medium">{project.budget}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Project Team</h3>
                      <div className="space-y-3">
                        {project.projectTeam.newMembers?.map((member:any, index:any) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <Users className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium">{member.name}</div>
                              <div className="text-xs text-muted-foreground">{member.designation}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Related Resources</h3>
                      <div className="space-y-2">
                        {project.relatedResources.map((resource:any, index:any) => (
                          <Link
                            key={index}
                            href={resource.url}
                            className="flex items-center gap-2 text-sm text-primary hover:underline"
                          >
                            <FileText className="h-4 w-4" />
                            {resource.title}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">Upcoming Events</h3>
                      {project?.upcomingEvents?.map((event:any, index:any) => (
                        <div key={index} className="flex items-start gap-3 mb-3">
                          <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Calendar className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{event.title}</div>
                            <div className="text-xs text-muted-foreground">{event.date.split("T")[0]}</div>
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
      </section>

      {/* Related Projects */}
      <section className="py-16">
        <div className="container">
          <h2 className="text-2xl font-bold mb-6">Related Projects</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projectsData
              .filter((p:any) => p.slug !== slugUrl)
              .slice(0, 3)
              .map((relatedProject:any, index:any) => (
                <Card key={index} className="overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden">
                    <Image
                      src={relatedProject.imageUrl || "/placeholder.svg"}
                      alt={relatedProject.title}
                      width={600}
                      height={450}
                      className="h-full w-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2">{relatedProject.title}</h3>
                    <p className="text-muted-foreground mb-4 line-clamp-2">{relatedProject.description}</p>
                    <Link href={`/projects/${relatedProject.slug}`}>
                      <Button variant="outline" size="sm">
                        View Project
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}
