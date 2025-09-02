"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Calendar, ChevronDown, Clock, Filter, MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { jobHooks } from "@/react-query/useJob"
import { CardSkeleton } from "@/components/ui/CardSkeleton"

// Departments for filtering
const departments = [
  { id: "all", name: "All Departments" },
  { id: "research", name: "Research" },
  { id: "programs", name: "Programs" },
  { id: "communications", name: "Communications" },
  { id: "advocacy", name: "Advocacy" },
  { id: "finance", name: "Finance" },
  { id: "administration", name: "Administration" },
]

// Locations for filtering
const locations = [
  { id: "all", name: "All Locations" },
  { id: "new-york", name: "New York, NY" },
  { id: "washington-dc", name: "Washington, DC" },
  { id: "boston", name: "Boston, MA" },
  { id: "remote", name: "Remote" },
]

// Job types for filtering - Added Volunteer option
const jobTypes = [
  { id: "all", name: "All Types" },
  { id: "fullTime", name: "Full-time" },
  { id: "partTime", name: "Part-time" },
  { id: "contract", name: "Contract" },
  { id: "internship", name: "Internship" },
  { id: "volunteer", name: "Volunteer" },
]

// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function CareersPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [showUrgentOnly, setShowUrgentOnly] = useState(false)
  const [selectedJob, setSelectedJob] = useState<number | null>(null)
  const jobHook = jobHooks()
  const { data: jobOpenings, isFetching } = jobHook.useFetchOpenJobs();
  console.log(jobOpenings);
  const [applicationData, setApplicationData] = useState({
    name: "",
    email: "",
    phone: "",
    resume: null as File | null,
    coverLetter: null as File | null,
    experience: "",
    linkedin: "",
    heardFrom: "",
    agreeToTerms: false,
  })
 
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Handle job type change with special case for volunteer

  const handleTypeFilterChange = (value: string) => {
    if (value === "volunteer") {
      router.push("/volunteer")
    } else {
      setTypeFilter(value)
    }
  }

  // Filter jobs based on search and filters
  const filteredJobs = jobOpenings?.data?.filter((job: any) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.department.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDepartment =
      departmentFilter === "all" || job.department.toLowerCase() === departmentFilter.toLowerCase()

    const matchesLocation =
      locationFilter === "all" ||
      job.location
        .toLowerCase()
        .includes(
          locationFilter === "new-york"
            ? "new york"
            : locationFilter === "washington-dc"
            ? "washington"
            : locationFilter.toLowerCase(),
        )

    const matchesType = typeFilter === "all" || job.jobType.toLowerCase() === typeFilter.toLowerCase()

    const matchesUrgent = !showUrgentOnly || job.isUrgent

    return matchesSearch && matchesDepartment && matchesLocation && matchesType  && matchesUrgent
  })

  const getJobById = (id: number) => {
    return jobOpenings?.data?.find((job: any) => job.id === id) || null
  }

  const selectedJobData = selectedJob ? getJobById(selectedJob) : null

  const handleApply = (id: number) => {
    setSelectedJob(id)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setApplicationData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCheckboxChange = (checked: boolean) => {
    setApplicationData((prev) => ({ ...prev, agreeToTerms: checked }))
  }

  const handleRadioChange = (value: string) => {
    setApplicationData((prev) => ({ ...prev, heardFrom: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const { name } = e.target
      setApplicationData((prev) => ({ ...prev, [name]: e.target.files![0] }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
   
  }

  const resetFilters = () => {
    setSearchTerm("")
    setDepartmentFilter("all")
    setLocationFilter("all")
    setTypeFilter("all")
    setShowUrgentOnly(false)
  }



  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Career Opportunities</h1>
            <p className="mt-6 text-lg text-gray-600">
              Join our team of dedicated professionals and contribute to our mission of developing innovative policy
              solutions for global health challenges
            </p>
          </div>
        </div>
      </section>

      {/* Volunteer Section */}
      <section className="py-8 bg-blue-50">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 rounded-lg bg-white shadow-sm border">
            <div>
              <h2 className="text-xl font-bold">Looking for Volunteer Opportunities?</h2>
              <p className="mt-2 text-gray-600">
                We offer a variety of volunteer positions that allow you to contribute to our mission while gaining
                valuable experience.
              </p>
            </div>
            <Link href="/volunteer">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                View Volunteer Opportunities
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search jobs..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2 md:hidden">
                    <Filter className="h-4 w-4" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>Narrow down job opportunities based on your preferences</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 flex flex-col gap-6">
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Department</h3>
                      <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Departments" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((department) => (
                            <SelectItem key={department.id} value={department.id}>
                              {department.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <h3 className="mb-2 text-sm font-medium">Location</h3>
                      <Select value={locationFilter} onValueChange={setLocationFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Locations" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map((location) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <h3 className="mb-2 text-sm font-medium">Job Type</h3>
                      <Select value={typeFilter} onValueChange={handleTypeFilterChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Types" />
                        </SelectTrigger>
                        <SelectContent>
                          {jobTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="urgent-mobile"
                          checked={showUrgentOnly}
                          onCheckedChange={(checked) => setShowUrgentOnly(checked === true)}
                        />
                        <label
                          htmlFor="urgent-mobile"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Urgent openings only
                        </label>
                      </div>
                    </div>

                    <Button variant="outline" onClick={resetFilters} className="mt-4">
                      Reset Filters
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>

              <div className="hidden md:flex md:gap-2">
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department.id} value={department.id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={locationFilter} onValueChange={setLocationFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location.id} value={location.id}>
                        {location.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Filters Sidebar - Desktop */}
            <div className="hidden md:block">
              <div className="rounded-lg border bg-card p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-medium">Filters</h3>

                <div className="space-y-6">
                  <div>
                    <h4 className="mb-2 text-sm font-medium">Job Type</h4>
                    <Select value={typeFilter} onValueChange={handleTypeFilterChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <h4 className="mb-2 text-sm font-medium">Options</h4>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="urgent"
                        checked={showUrgentOnly}
                        onCheckedChange={(checked) => setShowUrgentOnly(checked === true)}
                      />
                      <label
                        htmlFor="urgent"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Urgent openings only
                      </label>
                    </div>
                  </div>

                  <Button variant="outline" onClick={resetFilters} className="w-full">
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>

            {/* Jobs List */}
            <div className="md:col-span-3">
              {isFetching ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, index) => (
                    <CardSkeleton key={index} />
                  ))}
                </div>
              ) : filteredJobs?.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredJobs.map((job: any) => (
                    <Card key={job._id} className="flex h-full flex-col overflow-hidden transition-all hover:shadow-md">
                      <div className="pt-3 px-3 flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-xs font-medium">
                          {job.department}
                        </Badge>
                        {job.isUrgent && <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>}
                      </div>

                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-2 text-xl">{job?.title}</CardTitle>
                      </CardHeader>

                      <CardContent className="flex-grow">
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{job?.jobType}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>Deadline: {new Date(job?.deadline)?.toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{job.location}</span>
                          </div>
                        </div>
                        <CardDescription className="line-clamp-3">{job.description}</CardDescription>
                      </CardContent>

                      <CardFooter className="pt-0">
                        <Link href={`/careers/${job._id}`} className="w-full">
                          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                            View Details
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border bg-card p-8 text-center shadow-sm">
                  <h3 className="text-lg font-medium">No jobs found</h3>
                  <p className="mt-2 text-gray-500">Try adjusting your filters or search term</p>
                  <Button variant="outline" onClick={resetFilters} className="mt-4">
                    Reset Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>


      {/* Why Work With Us Section */}
      <section className="bg-primary py-16 text-primary-foreground md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Why Work With Us?</h2>
            <p className="mt-4 text-lg text-primary-foreground/80">
              Join our team and be part of an organization making a real difference in global health policy
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg bg-blue-500 p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
                  <path d="m7 10 3 3 7-7"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold">Meaningful Work</h3>
              <p className="mt-2 text-blue-100">
                Our work directly influences health policies that affect millions of lives around the world
              </p>
            </div>

            <div className="rounded-lg bg-blue-500 p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold">Collaborative Culture</h3>
              <p className="mt-2 text-blue-100">
                Work alongside leading experts in a supportive environment that values diverse perspectives
              </p>
            </div>

            <div className="rounded-lg bg-blue-500 p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold">Professional Growth</h3>
              <p className="mt-2 text-blue-100">
                We invest in our team members with mentorship, training opportunities, and clear paths for advancement
              </p>
            </div>
          </div>

          <div className="mt-12">
            <Collapsible className="mx-auto max-w-3xl rounded-lg bg-blue-500 p-6">
              <CollapsibleTrigger className="flex w-full items-center justify-between text-left">
                <h3 className="text-xl font-bold">Frequently Asked Questions</h3>
                <ChevronDown className="h-5 w-5 transition-transform ui-open:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-4">
                <div>
                  <h4 className="font-medium">What is the interview process like?</h4>
                  <p className="mt-1 text-blue-100">
                    Our interview process typically includes an initial screening, a skills assessment, and 1-2 rounds
                    of interviews with team members and leadership.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">Do you offer remote work options?</h4>
                  <p className="mt-1 text-blue-100">
                    Yes, many of our positions offer remote or hybrid work arrangements. Each job listing indicates the
                    location requirements.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">What benefits do you offer?</h4>
                  <p className="mt-1 text-blue-100">
                    We offer competitive salaries, health insurance, retirement plans, generous PTO, professional
                    development opportunities, and more.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">How long does the application process take?</h4>
                  <p className="mt-1 text-blue-100">
                    The timeline varies by position, but we typically aim to complete the entire process within 3-4
                    weeks from application to offer.
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </section>

      {/* Employee Testimonials */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">Employee Testimonials</h2>
            <p className="mt-4 text-lg text-gray-600">
              Hear from our team members about their experiences working at CRPIN
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <Card className="flex flex-col">
              <CardContent className="flex flex-grow flex-col p-6">
                <div className="mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-blue-600"
                  >
                    <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path>
                    <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"></path>
                  </svg>
                </div>
                <p className="flex-grow text-gray-600">
                  Working at CRPIN has been the most rewarding experience of my career. I've had the opportunity to
                  contribute to meaningful policy changes while growing professionally in a supportive environment.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">David Rodriguez</p>
                    <p className="text-sm text-gray-500">Senior Policy Researcher, 4 years</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardContent className="flex flex-grow flex-col p-6">
                <div className="mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-blue-600"
                  >
                    <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path>
                    <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"></path>
                  </svg>
                </div>
                <p className="flex-grow text-gray-600">
                  The collaborative culture at CRPIN is unmatched. I've been able to work with brilliant colleagues from
                  diverse backgrounds, all united by a commitment to improving global health through policy.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">Jennifer Kim</p>
                    <p className="text-sm text-gray-500">Program Manager, 3 years</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardContent className="flex flex-grow flex-col p-6">
                <div className="mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-blue-600"
                  >
                    <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path>
                    <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"></path>
                  </svg>
                </div>
                <p className="flex-grow text-gray-600">
                  CRPIN has provided me with incredible growth opportunities. In just two years, I've taken on
                  increasing responsibility and developed new skills with the support of mentors and professional
                  development resources.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">Marcus Johnson</p>
                    <p className="text-sm text-gray-500">Data Analyst, 2 years</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}