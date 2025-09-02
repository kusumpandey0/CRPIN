"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Calendar, Clock, MapPin, Share2, Users, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useEventHooks } from "@/react-query/useEvent"
import EventDetailLoading from "./loading"
import { useEventRegistrationHooks } from "@/react-query/useEventRegistration"
import toast from "react-hot-toast"



// Component for detailed event page
export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const{ id:eventId} = React.use(params);


  // Registration form state
  const [registrationForm, setRegistrationForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    heardFrom: "",
    specialRequirements: "",
    newsletter: true,
  })
  
  // Form submission states
  const [isSubmitted, setIsSubmitted] = useState(false)

  //fetching events
  const {data:event,isFetching,isError,error}=useEventHooks().useFetchEventById(eventId);

  //for registration for event
  const {mutate:postEventRegistration,isPending}=useEventRegistrationHooks().useCreateEventRegistration();
  console.log(event);

  // Handle form input changes
  const handleInputChange = (e:any) => {
    const { name, value } = e.target
    setRegistrationForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle checkbox/switch changes
  const handleSwitchChange = (checked:any) => {
    setRegistrationForm((prev) => ({
      ...prev,
      newsletter: checked,
    }))
  }

  // Handle form submission
  const handleSubmit = (e:any) => {
    e.preventDefault()
    const finalData={
      fullName:registrationForm.name,
      organizationName:registrationForm.organization,
      phoneNumber:registrationForm.phone,
      isSubscribed:registrationForm.newsletter,
      email:registrationForm.email,
      eventDiscoverySource:registrationForm.heardFrom,
      notes:registrationForm.specialRequirements

    }
    postEventRegistration({id:eventId,data:finalData},
      {
        onSuccess:(data)=>{
      toast.success(data.message);
      setIsSubmitted(true);
      console.log(data)
        },
        onError:(error)=>{
          toast.error(error.message);

        }
      }
    )
  }


  // Get related events
  // const relatedEvents = event.relatedEvents ? events.filter((e) => event.relatedEvents.includes(e.id)) : []
  if(isFetching){
    return(
      <EventDetailLoading/>

    )
  }
    // If event not found
  if (!event) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Event Not Found</h1>
        <p className="mb-8">The event you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/events">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16">
      {/* Event Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 py-12">
        <div className="container">
          <Link href="/events" className="inline-flex items-center text-sm text-gray-600 hover:text-primary mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Link>

          <div className="w-full">
            <div className="flex flex-wrap gap-2 mb-4">
              {event?.categories?.map((category:any, index:any) => (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {category.name}
              </span>
              ))}
              {event?.data?.status==="active" ? (
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                  Registration Open
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                  Coming Soon
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold md:text-4xl mb-4">{event?.data?.title}</h1>

            <div className="grid gap-6 md:grid-cols-3 text-gray-600 mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Date</p>
                  <p>{new Date(event?.data?.eventDate?.start).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Time</p>
                  <p>{event?.data?.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Location</p>
                  <p>{event?.data?.eventLocation}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-8">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90"
                disabled={event?.data?.status!=="active"}
                onClick={() => document.getElementById("registration-section")?.scrollIntoView({ behavior: "smooth" })}
              >
                {event?.data?.status==="active" ? "Register Now" : "Registration Coming Soon"}
              </Button>

              <Button size="lg" variant="outline">
                <Share2 className="mr-2 h-4 w-4" />
                Share Event
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid gap-12 md:grid-cols-3">
          <div className="md:col-span-2">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="mb-8">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="speakers">Speakers</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-0">
                <div className="prose max-w-none">
                  <p className="text-lg font-medium mb-4">{event.description}</p>
                  {event?.data?.longDescription?.split("\n\n").map((paragraph:any, index:any) => (
                    <p key={index} className="mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-8 grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Event Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Capacity:</span>
                        <span className="font-medium">{event?.data?.capacity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Price:</span>
                        <span className="font-medium">{event?.data?.price}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Organizer:</span>
                        <span className="font-medium">{event?.data?.organizer}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Sponsors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {event?.data?.sponsors?.map((sponsor:any, index:any) => (
                          <span key={index} className="rounded-full bg-gray-100 px-3 py-1 text-sm">
                            {sponsor}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Tags */}
                <div className="mt-8">
                  <h3 className="font-medium mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {event?.data?.tags?.map((tag:any, index:any) => (
                      <span key={index} className="rounded-full bg-gray-100 px-3 py-1 text-xs">
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              </TabsContent>



              <TabsContent value="speakers" className="mt-0">
                <h2 className="text-2xl font-bold mb-6">Speakers</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {event?.data?.speakers?.map((speaker:any, index:any) => (
                    <Card key={index}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="rounded-full bg-gray-200 h-16 w-16 flex items-center justify-center">
                            <span className="text-2xl font-bold text-gray-500">
                              {speaker.name
                                .split(" ")
                                .map((n:any) => n[0])
                                .join("")}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{speaker.name}</h3>
                            <p className="text-gray-600">{speaker.role}</p>
                            <p className="text-gray-600">{speaker.organization}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            {/* Registration Form */}
            {event?.data?.status==="active"&&
            <div id="registration-section" className="mt-12 scroll-mt-16">
              <Card>
                <CardHeader>
                  <CardTitle>Event Registration</CardTitle>
                  <CardDescription>Register for this event by filling out the form below.</CardDescription>
                </CardHeader>
                <CardContent>
                  {isSubmitted ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                      <CheckCircle2 className="mx-auto h-12 w-12 text-green-500 mb-4" />
                      <h3 className="text-xl font-bold text-green-800 mb-2">Registration Complete!</h3>
                      <p className="text-green-700 mb-4">
                        Thank you for registering for {event?.data?.title}. We have sent a confirmation email with all the
                        event details.
                      </p>
                      <Button className="bg-green-600 hover:bg-green-700" onClick={() => window.location.reload()}>
                        Return to Event Details
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Full Name *</Label>
                          <Input
                            id="name"
                            name="name"
                            value={registrationForm.name}
                            onChange={handleInputChange}
                            required
                            placeholder="Your full name"
                          />
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={registrationForm.email}
                            onChange={handleInputChange}
                            required
                            placeholder="Your email address"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={registrationForm.phone}
                            onChange={handleInputChange}
                            placeholder="Your phone number (optional)"
                          />
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="organization">Organization</Label>
                          <Input
                            id="organization"
                            name="organization"
                            value={registrationForm.organization}
                            onChange={handleInputChange}
                            placeholder="Your company or organization"
                          />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="heardFrom">How did you hear about this event?</Label>
                        <Select
                          value={registrationForm.heardFrom}
                          onValueChange={(value) => handleInputChange({ target: { name: "heardFrom", value } })}
                        >
                          <SelectTrigger id="heardFrom">
                            <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="email">Email Newsletter</SelectItem>
                            <SelectItem value="social">Social Media</SelectItem>
                            <SelectItem value="website">Website</SelectItem>
                            <SelectItem value="colleague">Colleague</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="specialRequirements">Special Requirements or Notes</Label>
                        <Textarea
                          id="specialRequirements"
                          name="specialRequirements"
                          value={registrationForm.specialRequirements}
                          onChange={handleInputChange}
                          placeholder="Any dietary requirements, accessibility needs, or other notes"
                          rows={3}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="newsletter"
                          checked={registrationForm.newsletter}
                          onCheckedChange={handleSwitchChange}
                        />
                        <Label htmlFor="newsletter">Subscribe to our newsletter for updates on future events</Label>
                      </div>

                      <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isPending}>
                        {isPending ? "Processing..." : "Complete Registration"}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>}
          </div>

          {/* Sidebar */}
          <div>
            {/* Related Events */}
            {/* <Card className="mb-6">
              <CardHeader>
                <CardTitle>Related Events</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {relatedEvents.length > 0 ? (
                  relatedEvents.map((relEvent) => (
                    <div key={relEvent.id} className="border-b pb-4 last:border-0">
                      <h3 className="font-medium hover:text-primary">
                        <Link href={`/events/${relEvent.id}`}>{relEvent.title}</Link>
                      </h3>
                      <div className="text-sm text-gray-600 flex items-center mt-1">
                        <Calendar className="h-3 w-3 mr-1" />
                        {relEvent.date}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No related events found.</p>
                )}
              </CardContent>
            </Card> */}

            {/* Event Information */}
            <Card>
              <CardHeader>
                <CardTitle>Event Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Capacity</p>
                    <p className="text-gray-600">{event?.data?.capacity} attendees</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  <div>
                    <p className="font-medium">Duration</p>
                    <p className="text-gray-600">{event?.data?.duration}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="M20 8H4" />
                    <path d="M8 16h.01" />
                    <path d="M12 16h.01" />
                    <path d="M16 16h.01" />
                  </svg>
                  <div>
                    <p className="font-medium">Price</p>
                    <p className="text-gray-600">{event?.data?.price}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                  >
                    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  <div>
                    <p className="font-medium">More Information</p>
                    <p className="text-gray-600">Contact us at events@crpin.org</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
