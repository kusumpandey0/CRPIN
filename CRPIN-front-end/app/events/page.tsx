"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Calendar, ChevronDown,MapPin, Search, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// Import useTheme hook to verify theme context is accessible
import { useTheme } from "@/components/theme-provider"
import { Label } from "@/components/ui/label"
import { useEventHooks } from "@/react-query/useEvent"
import { CardSkeleton } from "@/components/ui/CardSkeleton"
import Link from 'next/link'
import { match } from "assert"



// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function EventsPage() {
  // Add this line to access the theme context
  const { theme } = useTheme();
  
const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [commitmentFilter, setCommitmentFilter] = useState("all")
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false)
  const [showUrgentOnly, setShowUrgentOnly] = useState(false)
  const [selectedOpportunity, setSelectedOpportunity] = useState<number | null>(null)
  const [isApplying, setIsApplying] = useState(false)

  const [volunteerFormData, setVolunteerFormData] = useState({
    name: "",
    email: "",
    phone: "",
    interests: "",
    experience: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [volunteerFormOpen, setVolunteerFormOpen] = useState(false)
  const [pastEvents,setPastEvents]=useState<any>([]);
      const {data:events,isFetching,isError,error}=useEventHooks().useFetchEvents(page,limit);



useEffect(()=>{
  if(events){

    setPastEvents(()=>events?.data?.filter((event:any)=>event.status==="completed"))
  }
},[events])

  // Filter events based on search term and category
  const filteredEvents = events?.data?.filter((event:any) => {

    const isActiveAndPublished =
    event.status === "active" || event.status === "published";
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.eventLocation.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || event.categories.some((category:any)=>category.name=== categoryFilter) 
    return matchesSearch && matchesCategory &&isActiveAndPublished
  })

  const filteredPastEvents = pastEvents?.filter((event:any) => {
    const matchesSearch =
      event?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event?.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event?.eventLocation.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || event.categories.some((category:any)=>category.name=== categoryFilter)

    return matchesSearch && matchesCategory
  })


  const handleVolunteerChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setVolunteerFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSubmitted(true)
      setVolunteerFormData({
        name: "",
        email: "",
        phone: "",
        interests: "",
        experience: "",
      })
    }, 1500)
  }
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={`${heroGradient} py-16 md:py-24`}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Events</h1>
            <p className="mt-6 text-lg text-gray-600">
              Join us for our upcoming conferences, workshops, seminars, and other events
            </p>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search events..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="conference">Conference</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                  <SelectItem value="seminar">Seminar</SelectItem>
                  <SelectItem value="forum">Forum</SelectItem>
                  <SelectItem value="symposium">Symposium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs defaultValue="upcoming" className="w-full">
            <div className="flex justify-center">
              <TabsList className="mb-8">
                <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
                <TabsTrigger value="past">Past Events</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="upcoming" className="mt-0">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {isFetching?(Array(6).fill(null).map((_,i)=><CardSkeleton key={i}/>)):filteredEvents?.length > 0 ? (
                  filteredEvents?.map((event:any) => (
                    <Card key={event._id} className="overflow-hidden transition-all hover:shadow-md">
                      <div className="bg-primary/5 p-4 flex items-center justify-center">
                      {event.categories.map((event:any,index:any)=> 
                        <span key={index} className="text-primary font-medium">{event.name}</span>)}
                      </div>
                      <CardContent className="p-6 border-t">
                        <div className="mb-2 flex items-center justify-between">
                         { event.categories.map((category:any,index:any)=><span key={index} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                            {category.name}
                          </span>)}
                          {event.status==="active" ? (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                              Active
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                             Published
                            </span>
                          )}
                        </div>
                        <CardTitle className="mb-2 text-xl">{event.title}</CardTitle>
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(event.eventDate.start).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{event.eventLocation}</span>
                          </div>
                        </div>
                        <CardDescription className="line-clamp-3">{event.shortDescription}</CardDescription>
                      </CardContent>
                      <CardFooter className="flex justify-between p-6 pt-0">
                        <Link href={`/events/${event._id}`}>
                          <Button size="sm">Learn more</Button>
                        </Link>
                        
                        <Button
                          size="sm"
                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                         onClick={() => (window.location.href = `/events/${event._id}`)}
                         disabled={event.status!=="active"}
                        >
                          {event.status==="active" ? "Register Now" : "Coming Soon"}
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-lg text-gray-600">No  events found matching your search criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setCategoryFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="past" className="mt-0">
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {isFetching?<CardSkeleton/>:filteredPastEvents?.length > 0 ? (
                  filteredPastEvents?.map((event:any) => (
                    <Card key={event._id} className="overflow-hidden transition-all hover:shadow-md">
                      <div className="bg-blue-50 p-4 flex items-center justify-center">
                        {event?.categories.map((category:any,index:any)=> <span className="text-blue-800 font-medium">Past: {category.name}</span>)}
                      </div>
                      <CardContent className="p-6 border-t">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                            {event?.categories[0]?.name}
                          </span>
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
                            Past Event
                          </span>
                        </div>
                        <CardTitle className="mb-2 text-xl">{event.title}</CardTitle>
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(event.eventDate.start).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{event.eventLocation}</span>
                          </div>
                        </div>
                        <CardDescription className="line-clamp-3">{event.shortDescription}</CardDescription>
                      </CardContent>
                      <CardFooter className="flex justify-between p-6 pt-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => (window.location.href = `/events/${event._id}`)}
                        >
                          View Details
                        </Button>
                        <Button size="sm" variant="outline">
                          View Resources
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-lg text-gray-600">No past events found matching your search criteria.</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm("")
                        setCategoryFilter("all")
                      }}
                    >
                      Clear Filters
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Volunteer Section */}
      <section className="bg-primary py-16 text-primary-foreground md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Volunteer with Us</h2>
            <p className="mt-4 text-lg text-blue-100">
              Join our team of volunteers and contribute to our events and initiatives
            </p>
          </div>

          <Collapsible
            open={volunteerFormOpen}
            onOpenChange={setVolunteerFormOpen}
            className="mx-auto mt-8 max-w-2xl rounded-lg bg-white p-6 text-gray-900"
          >
            <CollapsibleTrigger asChild>
              <Button className="mx-auto mt-6 flex bg-white text-blue-600 hover:bg-blue-50">
                {volunteerFormOpen ? "Close Form" : "Apply as a Volunteer"}
                <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${volunteerFormOpen ? "rotate-180" : ""}`} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-6">
              {isSubmitted ? (
                <div className="rounded-lg bg-green-50 p-4 text-green-800">
                  <h3 className="text-lg font-medium">Thank you for your application!</h3>
                  <p className="mt-2">
                    We've received your volunteer application and will contact you soon about upcoming opportunities.
                  </p>
                  <Button
                    className="mt-4 bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setIsSubmitted(false)
                      setVolunteerFormOpen(false)
                    }}
                  >
                    Close
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleVolunteerSubmit} className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={volunteerFormData.name}
                      onChange={handleVolunteerChange}
                      required
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={volunteerFormData.email}
                      onChange={handleVolunteerChange}
                      required
                      placeholder="Your email address"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={volunteerFormData.phone}
                      onChange={handleVolunteerChange}
                      placeholder="Your phone number (optional)"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="interests">Areas of Interest</Label>
                    <Input
                      id="interests"
                      name="interests"
                      value={volunteerFormData.interests}
                      onChange={handleVolunteerChange}
                      required
                      placeholder="e.g., Event coordination, Research, Communications"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="experience">Relevant Experience</Label>
                    <textarea
                      id="experience"
                      name="experience"
                      value={volunteerFormData.experience}
                      onChange={handleVolunteerChange}
                      className="min-h-[100px] rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Briefly describe any relevant experience or skills"
                    />
                  </div>
                  <Button type="submit" className="mt-2 bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                  </Button>
                </form>
              )}
            </CollapsibleContent>
          </Collapsible>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="rounded-lg bg-blue-500 p-6 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-blue-600">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Event Support</h3>
              <p className="mt-2 text-blue-100">Help organize and run our conferences, workshops, and other events</p>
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
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold">Research Assistance</h3>
              <p className="mt-2 text-blue-100">
                Support our research projects through data collection, analysis, and literature reviews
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
                  <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"></path>
                </svg>
              </div>
              <h3 className="text-xl font-bold">Communications</h3>
              <p className="mt-2 text-blue-100">Help with content creation, social media, and outreach activities</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
