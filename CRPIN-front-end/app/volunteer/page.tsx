"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Calendar, ChevronDown, Clock, Filter, MapPin, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox" // Import CheckedState type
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
import { useVolunteerOppHooks } from "@/react-query/useVolunteer"
import toast from "react-hot-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { CardSkeleton } from "@/components/ui/CardSkeleton"

// Categories for filtering
const categories = [
  { id: "all", name: "All Categories" },
  { id: "research", name: "Research" },
  { id: "events", name: "Events" },
  { id: "communications", name: "Communications" },
  { id: "outreach", name: "Outreach" },
  { id: "development", name: "Development" },
]

// Locations for filtering
const locations = [
  { id: "all", name: "All Locations" },
  { id: "remote", name: "Remote" },
  { id: "washington-dc", name: "Washington DC" },
  { id: "hybrid", name: "Hybrid" },
]

// Commitment levels for filtering
const commitmentLevels = [
  { id: "all", name: "All Commitment Levels" },
  { id: "low", name: "Low (1-5 hours/week)" },
  { id: "medium", name: "Medium (6-10 hours/week)" },
  { id: "high", name: "High (10+ hours/week)" },
]

// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5"

export default function VolunteerPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [commitmentFilter, setCommitmentFilter] = useState("all")
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false)
  const [showUrgentOnly, setShowUrgentOnly] = useState(false)
  const [selectedOpportunity, setSelectedOpportunity] = useState<number | null>(null)
  const [isApplying, setIsApplying] = useState(false)
  const [applicationData, setApplicationData] = useState({
    name: "",
    email: "",
    phone: "",
    resume: null as File | null,
    experience: "",
    motivation: "",
    availability: "",
    heardFrom: "",
    agreeToTerms: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Fetching volunteer opportunities
  const useVolunteerOppHook = useVolunteerOppHooks()
  const { data: volunteerOpportunities, isFetching, isError, error } = useVolunteerOppHook.useFetchOpenVolunteerOpp()
  console.log("volunteerOpportunities", volunteerOpportunities)

  // Filter opportunities based on search and filters
  const filteredOpportunities = volunteerOpportunities?.data?.filter((opportunity: any) => {
    const matchesSearch =
      opportunity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opportunity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opportunity.categories.some((category: any) =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
      )

    const matchesCategory =
      categoryFilter === "all" ||
      opportunity.categories.some((category: any) => category.name.toLowerCase() === categoryFilter.toLowerCase())

    const matchesLocation =
      locationFilter === "all" ||
      opportunity.address
        .toLowerCase()
        .includes(locationFilter === "washington-dc" ? "washington" : locationFilter.toLowerCase())

    let matchesCommitment = true
    if (commitmentFilter !== "all") {
      const hours = opportunity.commitment.match(/\d+/g)
      if (hours && hours.length >= 2) {
        const minHours = Number.parseInt(hours[0])
        const maxHours = Number.parseInt(hours[1])

        if (commitmentFilter === "low" && minHours > 5) matchesCommitment = false
        if (commitmentFilter === "medium" && (maxHours < 6 || minHours > 10)) matchesCommitment = false
        if (commitmentFilter === "high" && maxHours < 10) matchesCommitment = false
      }
    }

    const matchesFeatured = !showFeaturedOnly || opportunity.featured
    const matchesUrgent = !showUrgentOnly || opportunity.isUrgent

    return matchesSearch && matchesCategory && matchesLocation && matchesCommitment && matchesFeatured && matchesUrgent
  })
  console.log(filteredOpportunities)

  const getOpportunityById = (id: number) => {
    return volunteerOpportunities?.data?.find((opp: any) => opp.id === id) || null
  }

  const selectedOpportunityData = selectedOpportunity ? getOpportunityById(selectedOpportunity) : null

  const handleApply = (id: number) => {
    setSelectedOpportunity(id)
    setIsApplying(true)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setApplicationData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCheckboxChange = (checked:any) => {
    // Convert CheckedState to boolean (ignore "indeterminate" since your state is boolean)
    setApplicationData((prev) => ({ ...prev, agreeToTerms: checked === true }))
  }

  const handleRadioChange = (value: string) => {
    setApplicationData((prev) => ({ ...prev, heardFrom: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setApplicationData((prev) => ({ ...prev, resume: e.target.files![0] }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSubmitted(true)
      // Reset form
      setApplicationData({
        name: "",
        email: "",
        phone: "",
        resume: null,
        experience: "",
        motivation: "",
        availability: "",
        heardFrom: "",
        agreeToTerms: false,
      })
    }, 1500)
  }

  const resetFilters = () => {
    setSearchTerm("")
    setCategoryFilter("all")
    setLocationFilter("all")
    setCommitmentFilter("all")
    setShowFeaturedOnly(false)
    setShowUrgentOnly(false)
  }

  isError ? toast.error(error.message) : ""

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Volunteer Opportunities</h1>
            <p className="mt-6 text-lg text-gray-600">
              Join our team of dedicated volunteers and contribute to our mission of developing innovative policy
              solutions
            </p>
          </div>
        </div>
      </section>

      {/* Opportunities Section */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1 md:max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search opportunities..."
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
                    <SheetDescription>Narrow down volunteer opportunities based on your preferences</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 flex flex-col gap-6">
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Category</h3>
                      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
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
                      <h3 className="mb-2 text-sm font-medium">Commitment</h3>
                      <Select value={commitmentFilter} onValueChange={setCommitmentFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All Commitment Levels" />
                        </SelectTrigger>
                        <SelectContent>
                          {commitmentLevels.map((level) => (
                            <SelectItem key={level.id} value={level.id}>
                              {level.name}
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
                          onCheckedChange={(checked: any) => setShowUrgentOnly(checked === true)}
                        />
                        <label
                          htmlFor="urgent-mobile"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Urgent opportunities only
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
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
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
                    <h4 className="mb-2 text-sm font-medium">Commitment Level</h4>
                    <Select value={commitmentFilter} onValueChange={setCommitmentFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All Commitment Levels" />
                      </SelectTrigger>
                      <SelectContent>
                        {commitmentLevels.map((level) => (
                          <SelectItem key={level.id} value={level.id}>
                            {level.name}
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
                        onCheckedChange={(checked: any) => setShowUrgentOnly(checked === true)}
                      />
                      <label
                        htmlFor="urgent"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Urgent opportunities only
                      </label>
                    </div>
                  </div>

                  <Button variant="outline" onClick={resetFilters} className="w-full">
                    Reset Filters
                  </Button>
                </div>
              </div>
            </div>

            {/* Opportunities List */}
            <div className="md:col-span-3">
              {isFetching ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, index) => (
                    <CardSkeleton key={index} />
                  ))}
                </div>
              ) : filteredOpportunities?.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredOpportunities?.map((opportunity: any) => (
                    <Card
                      key={opportunity._id}
                      className="flex h-full flex-col overflow-hidden transition-all hover:shadow-md"
                    >
                      <div className="relative">
                        <Image
                          src={opportunity?.imageUrl|| "/placeholder.svg"}
                          alt={opportunity?.title}
                          width={600}
                          height={300}
                          className="h-48 w-full object-cover"
                        />
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1">
                          {opportunity.categories?.map((category: any) => {
                            return (
                              <Badge
                                key={category._id}
                                variant="secondary"
                                className="bg-white/90 text-xs font-medium text-gray-800"
                              >
                                {category.name}
                              </Badge>
                            )
                          })}
                          {opportunity.isUrgent && (
                            <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>
                          )}
                        </div>
                      </div>

                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-2 text-xl">{opportunity.title}</CardTitle>
                      </CardHeader>

                      <CardContent className="flex-grow">
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{opportunity.timeCommitment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{opportunity.duration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{opportunity.address}</span>
                          </div>
                        </div>
                        <CardDescription className="line-clamp-3">{opportunity.description}</CardDescription>
                      </CardContent>

                      <CardFooter className="pt-0">
                        <Link href={`/volunteer/${opportunity._id}`}>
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
                  <h3 className="text-lg font-medium">No opportunities found</h3>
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

      {/* Application Dialog */}
      <Dialog open={isApplying} onOpenChange={setIsApplying}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Apply for Volunteer Position</DialogTitle>
            <DialogDescription>
              {selectedOpportunityData ? selectedOpportunityData.title : "Complete the form below to apply"}
            </DialogDescription>
          </DialogHeader>

          {isSubmitted ? (
            <div className="rounded-lg bg-green-50 p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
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
                  className="text-green-600"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-green-800">Application Submitted Successfully!</h3>
              <p className="mt-2 text-green-700">
                Thank you for your interest in volunteering with us. We've received your application and will contact
                you soon.
              </p>
              <Button
                className="mt-4 bg-green-600 hover:bg-green-700"
                onClick={() => {
                  setIsSubmitted(false)
                  setIsApplying(false)
                }}
              >
                Close
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={applicationData.name}
                    onChange={handleInputChange}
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
                    value={applicationData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="Your email address"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={applicationData.phone}
                  onChange={handleInputChange}
                  placeholder="Your phone number"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="resume">Resume/CV</Label>
                <Input
                  id="resume"
                  name="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  required
                />
                <p className="text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="experience">Relevant Experience</Label>
                <Textarea
                  id="experience"
                  name="experience"
                  value={applicationData.experience}
                  onChange={handleInputChange}
                  required
                  placeholder="Briefly describe your relevant experience and skills"
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="motivation">Motivation</Label>
                <Textarea
                  id="motivation"
                  name="motivation"
                  value={applicationData.motivation}
                  onChange={handleInputChange}
                  required
                  placeholder="Why are you interested in this volunteer opportunity?"
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="availability">Availability</Label>
                <Textarea
                  id="availability"
                  name="availability"
                  value={applicationData.availability}
                  onChange={handleInputChange}
                  required
                  placeholder="Please indicate your availability (days/times)"
                  className="min-h-[80px]"
                />
              </div>

              <div className="grid gap-2">
                <Label>How did you hear about us?</Label>
                <RadioGroup value={applicationData.heardFrom} onValueChange={handleRadioChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="website" id="website" />
                    <Label htmlFor="website" className="font-normal">
                      Website
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="social-media" id="social-media" />
                    <Label htmlFor="social-media" className="font-normal">
                      Social Media
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="friend" id="friend" />
                    <Label htmlFor="friend" className="font-normal">
                      Friend/Colleague
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="other" id="other" />
                    <Label htmlFor="other" className="font-normal">
                      Other
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox
                  id="terms"
                  checked={applicationData.agreeToTerms}
                  onCheckedChange={handleCheckboxChange}
                  required
                />
                <div className="grid gap-1.5 leading-none">
                  <label
                    htmlFor="terms"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I agree to the volunteer terms and conditions
                  </label>
                  <p className="text-xs text-gray-500">
                    By checking this box, you agree to our volunteer policies and code of conduct.
                  </p>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsApplying(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isSubmitting || !applicationData.agreeToTerms}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Why Volunteer Section */}
      <section className="bg-primary py-16 text-primary-foreground md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Why Volunteer With Us?</h2>
            <p className="mt-4 text-lg text-primary-foreground/80">
              Join our community of dedicated volunteers and make a meaningful impact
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
              <h3 className="text-xl font-bold">Make an Impact</h3>
              <p className="mt-2 text-blue-100">
                Contribute directly to policy development that addresses critical social challenges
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
              <h3 className="text-xl font-bold">Build Your Network</h3>
              <p className="mt-2 text-blue-100">
                Connect with policy experts, researchers, and like-minded individuals in your field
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
              <h3 className="text-xl font-bold">Develop Skills</h3>
              <p className="mt-2 text-blue-100">
                Gain valuable experience and enhance your professional skills in a supportive environment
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
                  <h4 className="font-medium">What is the time commitment for volunteers?</h4>
                  <p className="mt-1 text-blue-100">
                    Time commitments vary by role, ranging from 4-20 hours per week. Each opportunity listing specifies
                    the expected time commitment.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">Can I volunteer remotely?</h4>
                  <p className="mt-1 text-blue-100">
                    Yes, many of our volunteer opportunities are remote. Each listing indicates whether the position is
                    remote, in-person, or hybrid.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">Do I need specific qualifications to volunteer?</h4>
                  <p className="mt-1 text-blue-100">
                    Required qualifications vary by role. Some positions require specific skills or experience, while
                    others are open to beginners with a willingness to learn.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">Will I receive a reference letter after volunteering?</h4>
                  <p className="mt-1 text-blue-100">
                    Yes, volunteers who complete their commitment receive a reference letter detailing their
                    contributions and skills demonstrated.
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </section>

      {/* Volunteer Testimonials */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">Volunteer Testimonials</h2>
            <p className="mt-4 text-lg text-gray-600">
              Hear from some of our current and past volunteers about their experiences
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
                  Volunteering with CRPIN has been an incredible learning experience. I've developed research skills,
                  expanded my professional network, and contributed to meaningful policy work that makes a difference.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">Sarah Johnson</p>
                    <p className="text-sm text-gray-500">Research Assistant Volunteer</p>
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
                  As an event coordinator volunteer, I gained valuable experience in organizing high-profile policy
                  conferences. The team was supportive, and I made connections that led to my current job in the policy
                  sector.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">Michael Chen</p>
                    <p className="text-sm text-gray-500">Former Event Coordinator Volunteer</p>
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
                  The communications volunteer role allowed me to apply my skills in a meaningful way. I appreciated the
                  flexibility of remote work and the opportunity to contribute to important policy discussions.
                </p>
                <div className="mt-6 flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                  <div className="ml-3">
                    <p className="font-medium">Aisha Patel</p>
                    <p className="text-sm text-gray-500">Communications Volunteer</p>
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