"use client"

import React from "react"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Calendar, Check, Clock, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { useVolunteerOppHooks } from "@/react-query/useVolunteer"
import VolunteerDetailsLoading from "./loading"
import { useVolunteerAppHooks } from "@/react-query/useVolunteerApplication"
import toast from "react-hot-toast"
import { VolunteerApplicationFormData, volunteerApplicationSchema } from "@/validator/volunteerApplication"
import { z } from "zod"



// Related volunteer opportunities (for sidebar)
const getRelatedOpportunities = (volunteerOpportunities: any[],currentId: number, category: string) => {
  return volunteerOpportunities.filter((opp) => opp.id !== currentId && opp.category === category).slice(0, 3)
}

export default function VolunteerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const {id:opportunityId} = React.use(params)
  //fetching volunteer opportunities
  const useVolunteerOppHook=useVolunteerOppHooks();
    const {data:volunteerOpportunities,isFetching:fetchingOpportunities,isError,error}=useVolunteerOppHook.useFetchOpenVolunteerOpp();

    //query for volunteer application
    const useVolunteerAppHook=useVolunteerAppHooks();
    const {mutate:createVolunteerApplication,isPending}=useVolunteerAppHook.useCreateVolunteerApp();

  const [isSubmitted,setIsSubmitted] = useState(false)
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
const [errors, setErrors] = useState<Partial<Record<keyof VolunteerApplicationFormData, string>>>({});
  //checks for the particular opportunity
  const opportunity = volunteerOpportunities?.data?.find((opp:any) => opp._id === opportunityId)

  if(fetchingOpportunities){
    return (
      <VolunteerDetailsLoading/>
    )
    }

  if (!opportunity) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold">Opportunity Not Found</h1>
        <p className="mt-4">The volunteer opportunity you're looking for doesn't exist.</p>
        <Link href="/volunteer">
          <Button className="mt-6">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Volunteer Opportunities
          </Button>
        </Link>
      </div>
    )
  }

  const relatedOpportunities = getRelatedOpportunities(volunteerOpportunities?.data,Number(opportunityId), opportunity.category)
console.log(relatedOpportunities);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setApplicationData((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  const handleCheckboxChange = (checked: boolean) => {
    setApplicationData((prev) => ({ ...prev, agreeToTerms: checked }))
    setErrors((prev) => ({ ...prev, agreeToTerms: undefined }));
  }

  const handleRadioChange = (value: string) => {
    setApplicationData((prev) => ({ ...prev, heardFrom: value }))
      setErrors((prev) => ({ ...prev, heardFrom: undefined }));
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const { name } = e.target
      setApplicationData((prev) => ({ ...prev, [name]: e.target.files![0] }))
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  try{  
    volunteerApplicationSchema.parse(applicationData);
    const multiPartData=new FormData();
    multiPartData.append("fullName",applicationData.name)
    multiPartData.append("email",applicationData.email)
    multiPartData.append("phoneNumber",applicationData.phone)
    multiPartData.append('volunteerResume',applicationData.resume!)
    multiPartData.append("experience",applicationData.experience)
    multiPartData.append("motivation",applicationData.motivation)
    multiPartData.append("availability",applicationData.availability)
    multiPartData.append("heardAboutUs",applicationData.heardFrom)
   

    createVolunteerApplication({id:opportunityId,data:multiPartData},{
      onSuccess:(data)=>{
        toast.success(data.message);
        setIsSubmitted(true);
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
      },
      onError:(error)=>{
        toast.error(error.message);
      }
    }
      
    );}
  catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          name: fieldErrors.name?.[0],
          email: fieldErrors.email?.[0],
          phone: fieldErrors.phone?.[0],
          resume: fieldErrors.resume?.[0],
          experience: fieldErrors.experience?.[0],
          motivation: fieldErrors.motivation?.[0],
          availability: fieldErrors.availability?.[0],
          heardFrom: fieldErrors.heardFrom?.[0],
          agreeToTerms: fieldErrors.agreeToTerms?.[0],
        });
        toast.error("Please correct the form errors before submitting.");
      } else {
        console.error("Unexpected error:", error);
        toast.error("An unexpected error occurred");
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container py-8">
          <Link href="/volunteer" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Volunteer Opportunities
          </Link>
          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap gap-2">
                {opportunity.categories?.map((category:any) =>{
                    return(
                    <Badge key={category._id} variant="secondary" className="bg-white/90 text-xs font-medium text-gray-800">
                   {category.name}
                   </Badge>)})
                     }
                
                {opportunity.isUrgent && <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>}
              </div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{opportunity.title}</h1>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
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
            </div>
            <div className="mt-6 md:mt-0">
              <Button
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 md:w-auto"
                onClick={() => document.getElementById("apply-section")?.scrollIntoView({ behavior: "smooth" })}
              >
                Apply Now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl bg-white shadow">
              <div className="relative h-64 w-full md:h-80">
                <Image
                  src={opportunity?.imageUrl|| "/placeholder.svg"}
                  alt={opportunity?.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              <Tabs defaultValue="overview" className="p-6">
                <TabsList className="mb-6 grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="responsibilities">Responsibilities</TabsTrigger>
                  <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">About This Opportunity</h2>
                    <p className="mt-4 text-gray-700">{opportunity?.description}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold">Benefits</h3>
                    <ul className="mt-4 space-y-2">
                      {opportunity?.benefits.map((benefit:any, index:any) => (
                        <li key={index} className="flex items-start">
                          <Check className="mr-2 mt-1 h-4 w-4 text-green-500 flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold">Application Deadline</h3>
                    <p className="mt-2 text-gray-700">{new Date(opportunity.deadline).toLocaleDateString()}</p>
                  </div>
                </TabsContent>

                <TabsContent value="responsibilities" className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">Key Responsibilities</h2>
                    <p className="mt-2 text-gray-700">
                      As a volunteer in this role, you will be responsible for the following:
                    </p>
                    <ul className="mt-4 space-y-2">
                      {opportunity.responsibilities.map((responsibility:any, index:any) => (
                        <li key={index} className="flex items-start">
                          <Check className="mr-2 mt-1 h-4 w-4 text-green-500 flex-shrink-0" />
                          <span>{responsibility}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </TabsContent>

                <TabsContent value="qualifications" className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">Qualifications</h2>
                    <p className="mt-2 text-gray-700">The ideal candidate for this volunteer opportunity will have:</p>
                    <ul className="mt-4 space-y-2">
                      {opportunity?.requirements?.map((qualification:any, index:any) => (
                        <li key={index} className="flex items-start">
                          <Check className="mr-2 mt-1 h-4 w-4 text-green-500 flex-shrink-0" />
                          <span>{qualification}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Application Form */}
            <div id="apply-section" className="mt-8 rounded-xl bg-white p-6 shadow">
              <h2 className="text-2xl font-bold">Apply for This Opportunity</h2>
              <p className="mt-2 text-gray-600">
                Complete the form below to apply for the {opportunity.title} position.
              </p>

              {isSubmitted ? (
                <div className="mt-6 rounded-lg bg-green-50 p-6 text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <Check className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-medium text-green-800">Application Submitted Successfully!</h3>
                  <p className="mt-2 text-green-700">
                    Thank you for your interest in volunteering with us. We've received your application and will
                    contact you soon.
                  </p>
                  <Button className="mt-4 bg-green-600 hover:bg-green-700" onClick={() => setIsSubmitted(false)}>
                    Submit Another Application
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        name="name"
                        value={applicationData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Your full name"
                         className={errors.name ? "border-red-500" : ""}
                      />
                       {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={applicationData.email}
                        onChange={handleInputChange}
                        required
                        placeholder="Your email address"
                          className={errors.email ? "border-red-500" : ""}
                      />
                        {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={applicationData.phone}
                      onChange={handleInputChange}
                      placeholder="Your phone number"
                     className={errors.phone ? "border-red-500" : ""}
                          />
                          {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="resume">Resume/CV</Label>
                    <Input
                      id="resume"
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      required
                     className={errors.resume ? "border-red-500" : ""}
                          />
                          <p className="text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
                          {errors.resume && <p className="text-sm text-red-500">{errors.resume}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Relevant Experience</Label>
                    <Textarea
                      id="experience"
                      name="experience"
                      value={applicationData.experience}
                      onChange={handleInputChange}
                      required
                      placeholder="Briefly describe your relevant experience and skills"
                      className={`min-h-[100px] ${errors.resume ? "border-red-500" : ""} `}
                    />
                     {errors.experience && <p className="text-sm text-red-500">{errors.experience}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="motivation">Motivation</Label>
                    <Textarea
                      id="motivation"
                      name="motivation"
                      value={applicationData.motivation}
                      onChange={handleInputChange}
                      required
                      placeholder="Why are you interested in this volunteer opportunity?"
                       className={`min-h-[100px] ${errors.resume ? "border-red-500" : ""} `}
                    />
                     {errors.motivation && <p className="text-sm text-red-500">{errors.motivation}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="availability">Availability</Label>
                    <Textarea
                      id="availability"
                      name="availability"
                      value={applicationData.availability}
                      onChange={handleInputChange}
                      required
                      placeholder="Please indicate your availability (days/times)"
                     className={`min-h-[100px] ${errors.resume ? "border-red-500" : ""} `}
                    />
                     {errors.availability && <p className="text-sm text-red-500">{errors.availability}</p>}
                  </div>

                  <div className="space-y-2">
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
                   {errors.agreeToTerms && <p className="text-sm text-red-500">{errors.agreeToTerms}</p>}

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={isPending || !applicationData.agreeToTerms}
                  >
                    {isPending ? "Submitting..." : "Submit Application"}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Opportunity Info Card */}
            <Card>
              <CardHeader>
                <CardTitle>Opportunity Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Category</h3>
                  <p>{opportunity.categories.map((category: any) => category.name)}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Time Commitment</h3>
                  <p>{opportunity.timeCommitment}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Duration</h3>
                  <p>{opportunity.duration}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Location</h3>
                  <p>{opportunity.address}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Application Deadline</h3>
                  <p>{new Date(opportunity.deadline).toLocaleDateString()}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Status</h3>
                  <Badge variant={opportunity.status.toLowerCase() === "open" ? "default" : "secondary"}>
                    {opportunity.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Related Opportunities */}
            {relatedOpportunities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Similar Opportunities</CardTitle>
                  <CardDescription>Other volunteer positions you might be interested in</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {relatedOpportunities.map((relatedOpp) => (
                    <Link key={relatedOpp._id} href={`/volunteer/${relatedOpp._id}`}>
                      <div className="group rounded-lg border p-3 transition-colors hover:bg-gray-50">
                        <h3 className="font-medium group-hover:text-primary">{relatedOpp.title}</h3>
                        <div className="mt-2 flex flex-wrap gap-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{relatedOpp.timeCommitment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span>{relatedOpp.address}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                  <Link href="/volunteer">
                    <Button variant="outline" className="w-full">
                      View All Opportunities
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Questions?</CardTitle>
                <CardDescription>Contact our volunteer coordinator</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  If you have any questions about this volunteer opportunity or the application process, please contact
                  our volunteer coordinator.
                </p>
                <Button className="mt-4 w-full">Contact Us</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
