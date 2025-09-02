"use client"

import React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Calendar, Clock, Download, MapPin, Share2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { jobHooks } from "@/react-query/useJob"
import  CareerDetailLoading from "./loading"
import { useJobApplicationHooks } from "@/react-query/useJobApplication"
import toast from "react-hot-toast"
import { JobApplicationFormData, jobApplicationSchema } from "@/validator/jobApplicationValidator"
import { z } from "zod"



export default function CareerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id:jobId } = React.use(params);
  const router = useRouter()
  const jobHook=jobHooks();
  const {data:job,isFetching:jobIsFetching}=jobHook.useFetchJob(jobId.toString());
  const {data:jobs,isFetching:jobsIsFetching}=jobHook.useFetchOpenJobs();


  const [isApplying, setIsApplying] = useState(false)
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
  const [errors, setErrors] = useState<Partial<Record<keyof JobApplicationFormData, string>>>({});
  const jobApplicationHook=useJobApplicationHooks();
  const {mutate:createJobApplication,isPending}=jobApplicationHook.useCreateJobApplication();
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)


    // Get related jobs based on department

  const getRelatedJobs = (currentJobId: number, department: string) => {
    return jobs?.data?.filter((job:any) => job.id !== currentJobId && job.department === department).slice(0, 3)
  }
  const relatedJobs = getRelatedJobs(parseInt(jobId), job?.data?.department)
  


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

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate form data
      jobApplicationSchema.parse(applicationData);

      // Create FormData for submission
      const formData = new FormData();
      formData.append("fullName", applicationData.name);
      formData.append("email", applicationData.email);
      formData.append("phoneNumber", applicationData.phone);
      formData.append("jobResume", applicationData.resume!);
      if (applicationData.coverLetter) {
        formData.append("jobCoverLetter", applicationData.coverLetter);
      }
      formData.append("experience", applicationData.experience);
      formData.append("linkedInURL", applicationData.linkedin);
      formData.append("heardAboutUs", applicationData.heardFrom);

      createJobApplication({ jobId, data: formData }, {
        onSuccess: (data) => {
          toast.success(data.message);
          setIsSubmitted(true);
          setApplicationData({
            name: "",
            email: "",
            phone: "",
            resume: null,
            coverLetter: null,
            experience: "",
            linkedin: "",
            heardFrom: "website",
            agreeToTerms: false,
          });
          setErrors({});
        },
        onError: (error) => {
          console.error("createJobApplication error:", error);
          toast.error(error.message);
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          name: fieldErrors.name?.[0],
          email: fieldErrors.email?.[0],
          phone: fieldErrors.phone?.[0],
          resume: fieldErrors.resume?.[0],
          coverLetter: fieldErrors.coverLetter?.[0],
          experience: fieldErrors.experience?.[0],
          linkedin: fieldErrors.linkedin?.[0],
          heardFrom: fieldErrors.heardFrom?.[0],
          agreeToTerms: fieldErrors.agreeToTerms?.[0],
        });
        toast.error("Please correct the form errors before submitting.");
      } else {
        console.error("Unexpected error:", error);
        toast.error("An unexpected error occurred");
      }
    }
  };

  return (
    jobIsFetching || jobsIsFetching ?( <CareerDetailLoading/> ):
    (<div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <Link href="/careers">
                <Button variant="ghost" className="mb-2 flex items-center gap-1 p-0 text-gray-600">
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Careers</span>
                </Button>
              </Link>
              <h1 className="text-3xl font-bold">{job?.data?.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  {job?.data?.department}
                </Badge>
                {job?.data?.isUrgent && <Badge className="bg-red-500 text-white">Urgent</Badge>}
                <span className="text-sm text-gray-500">Posted: {new Date(job?.data?.createdAt).toDateString()} </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="flex items-center gap-1">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </Button>
              <Button onClick={() => setIsApplying(true)}>Apply Now</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content Area */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <Tabs defaultValue="overview">
                  <TabsList className="mb-6 grid w-full grid-cols-3">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="responsibilities">Responsibilities</TabsTrigger>
                    <TabsTrigger value="requirements">Requirements</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold">Job Description</h2>
                      <p className="mt-2 text-gray-700">{job?.data?.description}</p>
                    </div>

                    <div>
                      <h2 className="text-xl font-semibold">Benefits</h2>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-gray-700">
                        {job?.data?.benefits.map((benefit:any, index:any) => (
                          <li key={index}>{benefit}</li>
                        ))}
                      </ul>
                    </div>
                  </TabsContent>

                  <TabsContent value="responsibilities" className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold">Key Responsibilities</h2>
                      <ul className="mt-4 list-inside list-disc space-y-3 text-gray-700">
                        {job?.data?.responsibilities.map((responsibility:any, index:any) => (
                          <li key={index} className="pl-2">
                            {responsibility}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-4">
                      <h3 className="font-medium text-blue-800">What You'll Achieve</h3>
                      <p className="mt-2 text-blue-700">
                        In this role, you'll have the opportunity to make a significant impact on our organization's
                        mission by contributing your expertise to important healthcare policy initiatives.
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="requirements" className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold">Qualifications</h2>
                      <ul className="mt-4 list-inside list-disc space-y-3 text-gray-700">
                        {job?.data?.requirements?.map((requirement:any, index:any) => (
                          <li key={index} className="pl-2">
                            {requirement}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg bg-green-50 p-4">
                      <h3 className="font-medium text-green-800">Ideal Candidate</h3>
                      <p className="mt-2 text-green-700">
                        The ideal candidate is passionate about healthcare policy, has excellent analytical skills, and
                        thrives in a collaborative environment. You should be self-motivated and committed to our
                        mission of improving healthcare through evidence-based policy.
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Application Form */}
            {isApplying && (
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle>Apply for {job?.title}</CardTitle>
                  <CardDescription>Please complete the form below to apply for this position</CardDescription>
                </CardHeader>

                {isSubmitted ? (
                  <CardContent>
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
                        Thank you for your interest in joining our team. We've received your application and will
                        contact you soon.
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
                  </CardContent>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="name">Full Name</Label>
                         <Input
                              id="name"
                              name="name"
                              value={applicationData.name}
                              onChange={handleInputChange}
                              placeholder="Your full name"
                              className={errors.name ? "border-red-500" : ""}
                            />
                            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                          </div>
                        <div className="grid gap-2">
                          <Label htmlFor="email">Email</Label>
                        <Input
                              id="email"
                              name="email"
                              type="email"
                              value={applicationData.email}
                              onChange={handleInputChange}
                              placeholder="Your email address"
                              className={errors.email ? "border-red-500" : ""}
                            />
                            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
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
                            className={errors.phone ? "border-red-500" : ""}
                          />
                          {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                        </div>

                      <div className="grid gap-2">
                        <Label htmlFor="linkedin">LinkedIn Profile (Optional)</Label>
                     <Input
                            id="linkedin"
                            name="linkedin"
                            type="url"
                            value={applicationData.linkedin}
                            onChange={handleInputChange}
                            placeholder="https://linkedin.com/in/yourprofile"
                            className={errors.linkedin ? "border-red-500" : ""}
                          />
                          {errors.linkedin && <p className="text-sm text-red-500">{errors.linkedin}</p>}
                        </div>

                      <div className="grid gap-2">
                        <Label htmlFor="resume">Resume/CV</Label>
                       <Input
                            id="resume"
                            name="resume"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileChange}
                            className={errors.resume ? "border-red-500" : ""}
                          />
                          <p className="text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
                          {errors.resume && <p className="text-sm text-red-500">{errors.resume}</p>}
                        </div>

                      <div className="grid gap-2">
                        <Label htmlFor="coverLetter">Cover Letter</Label>
                      <Input
                            id="coverLetter"
                            name="coverLetter"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileChange}
                            className={errors.coverLetter ? "border-red-500" : ""}
                          />
                          <p className="text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
                          {errors.coverLetter && <p className="text-sm text-red-500">{errors.coverLetter}</p>}
                        </div>

                      <div className="grid gap-2">
                        <Label htmlFor="experience">Relevant Experience</Label>
                      <Textarea
                            id="experience"
                            name="experience"
                            value={applicationData.experience}
                            onChange={handleInputChange}
                            placeholder="Briefly describe your relevant experience and skills"
                            className={`min-h-[100px] ${errors.experience ? "border-red-500" : ""}`}
                          />
                          {errors.experience && <p className="text-sm text-red-500">{errors.experience}</p>}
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
                            <RadioGroupItem value="linkedin" id="linkedin" />
                            <Label htmlFor="linkedin" className="font-normal">
                              LinkedIn
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="indeed" id="indeed" />
                            <Label htmlFor="indeed" className="font-normal">
                              Indeed
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="referral" id="referral" />
                            <Label htmlFor="referral" className="font-normal">
                              Referral
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="other" id="other" />
                            <Label htmlFor="other" className="font-normal">
                              Other
                            </Label>
                          </div>
                        </RadioGroup>
                   {errors.heardFrom && <p className="text-sm text-red-500">{errors.heardFrom}</p>}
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
                            I agree to the terms and conditions
                          </label>
                          <p className="text-xs text-gray-500">
                            By checking this box, you agree to our privacy policy and application terms.
                          </p>
                        </div>
                      </div>
                      {errors.agreeToTerms && <p className="text-sm text-red-500">{errors.agreeToTerms}</p>}
                    </CardContent>

                    <CardFooter className="flex justify-between">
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
                    </CardFooter>
                  </form>
                )}
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Information Card */}
            <Card>
              <CardHeader>
                <CardTitle>Job Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Job Type</p>
                    <p className="text-gray-600">{job?.data?.jobType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Location</p>
                    <p className="text-gray-600">{job?.data?.location}</p>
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
                    className="text-gray-500"
                  >
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium">Salary Range</p>
                    <p className="text-gray-600">{job?.data?.salary}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-medium">Application Deadline</p>
                    <p className="text-gray-600">{new Date(job?.data?.deadline).toDateString() }</p>
                  </div>
                </div>

                <Separator />

                <Button className="w-full" onClick={() => setIsApplying(true)}>
                  Apply Now
                </Button>

                <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                  <Download className="h-4 w-4" />
                  <span>Download Job Description</span>
                </Button>
              </CardContent>
            </Card>

            {/* Related Jobs */}
            {relatedJobs?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Similar Positions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {relatedJobs?.map((relatedJob:any) => (
                    <Link href={`/careers/${relatedJob._id}`} key={relatedJob._id}>
                      <div className="rounded-lg border p-4 transition-all hover:bg-gray-50">
                        <h3 className="font-medium">{relatedJob.title}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {relatedJob.department}
                          </Badge>
                          <span className="text-xs text-gray-500">{relatedJob?.location}</span>
                        </div>
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">{relatedJob?.description}</p>
                      </div>
                    </Link>
                  ))}

                  <Link href="/careers">
                    <Button variant="link" className="w-full">
                      View All Positions
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Questions?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  If you have any questions about this position, please contact our HR team.
                </p>
                <div className="mt-4 space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">Email:</span>{" "}
                    <a href="mailto:careers@crpin.org" className="text-blue-600 hover:underline">
                      careers@crpin.org
                    </a>
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Phone:</span> +1 (555) 123-4567
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>)
  )
}