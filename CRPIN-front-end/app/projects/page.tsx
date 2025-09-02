"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card"
import { useTheme } from "@/components/theme-provider"
import { projectHooks } from "@/react-query/useProject"
import { CardSkeleton } from "@/components/ui/CardSkeleton"
import { useState } from "react"

// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function ProjectsPage() {
  // Access the theme context
  const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const { theme } = useTheme()
  const projectHook=projectHooks();
  const {data:Projects,isFetching:isFetchingAllProjects}=projectHook.useFetchAllProjects(page,limit);

  // Use all projects without filtering
  const filteredProjects = Projects?.data;
 const handleNextPage=()=>{
    if (Projects?.pagination.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePreviousPage=()=>{
    if (Projects?.pagination.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Our Projects</h1>
            <p className="mt-6 text-lg text-gray-600">
              Explore our research and policy initiatives aimed at addressing critical challenges in healthcare,
              sustainability, and social development.
            </p>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 
          ">
            {isFetchingAllProjects? (Array(3).fill(null).map((_,i)=><CardSkeleton key={i}/>)):!filteredProjects.length?<div className="text-gray-500 text-3xl ">No Projects To Show.</div>:filteredProjects?.map((project:any, index:any) => (
              <Card key={index} className="overflow-hidden transition-all hover:shadow-md">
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
                  <div className="mb-2 flex items-center justify-between">
                  <div>
                     { project?.categories?.map((category:any)=>  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{category.name}  </span>)}
                  </div>
                    <span className="text-sm text-gray-500">{project.status}</span>
                  </div>
                  <CardTitle className="mb-2 text-xl">{project.title}</CardTitle>
                  <CardDescription className="line-clamp-3">{project.shortDescription}</CardDescription>
                </CardContent>
                <CardFooter className="flex justify-end p-6 pt-0">
                  <Link href={`/projects/${project.slug}`}>
                    <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                      Learn More <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>
      {Projects?.pagination?.totalPages?(
<section className=" py-16 m-4 md:py-24 flex justify-end">{/* Pagination Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!Projects?.pagination?.hasPrevious || isFetchingAllProjects}
              onClick={handlePreviousPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Previous
            </Button>
            <div className="flex justify-end items-center gap-2">
              {Array.from(
                { length: Projects?.pagination?.totalPages || 1 },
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
              disabled={!Projects?.pagination?.hasNext || isFetchingAllProjects}
              onClick={handleNextPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Next
            </Button>
          </div></section>):(<></>)}
      {/* Project Areas Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Focus Areas</h2>
            <p className="mt-4 text-lg text-gray-600">Explore our key project areas and thematic focus</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Healthcare Access",
                description:
                  "Improving access to quality healthcare services for underserved communities through innovative approaches and policy advocacy.",
              },
              {
                title: "Medical Research",
                description:
                  "Supporting cutting-edge medical research to address critical health challenges and develop new treatments and interventions.",
              },
              {
                title: "Public Health",
                description:
                  "Promoting public health initiatives that focus on prevention, education, and community-based approaches to health improvement.",
              },
              {
                title: "Healthcare Technology",
                description:
                  "Leveraging technology to enhance healthcare delivery, improve patient outcomes, and increase efficiency in healthcare systems.",
              },
              {
                title: "Health Policy",
                description:
                  "Advocating for evidence-based health policies that promote equity, quality, and sustainability in healthcare systems.",
              },
              {
                title: "Global Health",
                description:
                  "Addressing global health challenges through collaborative international initiatives and knowledge sharing across borders.",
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
