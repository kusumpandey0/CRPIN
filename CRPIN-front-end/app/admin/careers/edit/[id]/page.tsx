"use client"

import React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import toast from "react-hot-toast"
import { jobHooks } from "@/react-query/useJob"
import { JobFormData, jobSchema } from "@/validator/careerValidator"
import { z } from "zod"



export default function EditJobPostingPage({ params }: { params:Promise< { id: string }> }) {
  const router = useRouter()
  const { id } = React.use(params)
  const jobHook = jobHooks()
  const { data: job ,isFetching } = jobHook.useFetchJob(id)
  const { mutate: updateJob, isPending, error } = jobHook.useUpdateJob();

  console.log(job);

  const [formData, setFormData] = useState({
    title: "",
    department: "",
    location: "",
    jobType: "fullTime",
    salary: "",
    deadline: "",
    status: "open",
    isUrgent: false,
    description: "",
    requirements: [""],
    responsibilities: [""],
    benefits: [""],
    email: "",
    phone: "",
  })
  const [errors, setErrors] = useState<
    Partial<
      Record<keyof JobFormData | "requirementItem" | "responsibilityItem" | "benefitItem", string>
    >
  >({});
  useEffect(()=>{
    if(job?.data){
      setFormData({
        title:job?.data?.title,
        department:job?.data?.department,
        location:job?.data?.location,
        jobType:job?.data?.jobType,
        salary:job?.data?.salary,
        deadline:job?.data?.deadline.split("T")[0],
        status:job?.data?.status,
        isUrgent:job?.data?.isUrgent,
        description:job?.data?.description,
        requirements:job?.data?.requirements,
        responsibilities:job?.data?.responsibilities,
        benefits:job?.data?.benefits,
        email:job?.data?.email,
        phone:job?.data?.phone,
      })
    }
  },[job])
  

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }))
     setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  const handleListItemChange = (
    listName: "requirements" | "responsibilities" | "benefits",
    index: number,
    value: string,
  ) => {
    setFormData((prev) => {
      const newList = [...prev[listName]]
      newList[index] = value
      return { ...prev, [listName]: newList }
    })
      if(listName==="responsibilities")
      {
        setErrors((prev)=>({
          ...prev,
           [listName]: undefined,
     
          ["responsibilityItem"]:undefined
        })
      
        )
        }
  
    setErrors((prev) => ({
      ...prev,
      [listName]: undefined,
      [`${listName.slice(0, -1)}Item`]: undefined, 
    }));
  }

 const addListItem = (listName: "requirements" | "responsibilities" | "benefits") => {
    const currentList = formData[listName];
    const lastItem = currentList[currentList.length - 1];
    if (lastItem === "") {
      if(listName==="responsibilities")
      {
        setErrors((prev)=>({
          ...prev,
          ["responsibilityItem"]:"Please fill in this field before adding a new one.",

        })
      
        )
        return;}
      setErrors((prev) => ({
        ...prev,
        [`${listName.slice(0, -1)}Item`]: "Please fill in this field before adding a new one.",
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [listName]: [...currentList, ""],
    }));
 if(listName==="responsibilities")
      {
        setErrors((prev)=>({
          ...prev,
            [listName]: undefined,
          ["responsibilityItem"]:undefined,

        })
      
        )
        }
    setErrors((prev) => ({
      ...prev,
      [listName]: undefined,
      [`${listName.slice(0, -1)}Item`]: undefined, 
    }));
  };

  const removeListItem = (listName: "requirements" | "responsibilities" | "benefits", index: number) => {
    setFormData((prev) => {
      const newList = [...prev[listName]]
      newList.splice(index, 1)
      return { ...prev, [listName]: newList }
    })
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
   try{
    jobSchema.parse(formData);
     updateJob({ id,data:{...formData} }, {
      onSuccess: (data) => {
        toast.success(data.message)
          setFormData({
            title: "",
            department: "",
            location: "",
            jobType: "fullTime",
            salary: "",
            deadline: "",
            status: "Open",
            isUrgent: false,
            description: "",
            requirements: [""],
            responsibilities: [""],
            benefits: [""],
            email: "",
            phone: "",
          });
          setErrors({});
        router.push("/admin/careers")
      },
      onError: (error) => {
        console.log("updateJob error", error)
        toast.error(error.message)
      },
   
    })}
   catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          title: fieldErrors.title?.[0],
          department: fieldErrors.department?.[0],
          location: fieldErrors.location?.[0],
          jobType: fieldErrors.jobType?.[0],
          salary: fieldErrors.salary?.[0],
          deadline: fieldErrors.deadline?.[0],
          status: fieldErrors.status?.[0],
          isUrgent: fieldErrors.isUrgent?.[0],
          description: fieldErrors.description?.[0],
          requirements: fieldErrors.requirements?.[0] ? "At least one requirement is required" : undefined,
          requirementItem: fieldErrors.requirements?.some((_, idx) => fieldErrors.requirements?.[idx]?.[0])
            ? "Requirement cannot be empty"
            : undefined,
          responsibilities: fieldErrors.responsibilities?.[0] ? "At least one responsibility is required" : undefined,
          responsibilityItem: fieldErrors.responsibilities?.some((_, idx) => fieldErrors.responsibilities?.[idx]?.[0])
            ? "Responsibility cannot be empty"
            : undefined,
          benefits: fieldErrors.benefits?.[0] ? "At least one benefit is required" : undefined,
          benefitItem: fieldErrors.benefits?.some((_, idx) => fieldErrors.benefits?.[idx]?.[0])
            ? "Benefit cannot be empty"
            : undefined,
          email: fieldErrors.email?.[0],
          phone: fieldErrors.phone?.[0],
        });
        toast.error("Please correct the form errors before submitting.");
      } else {
        toast.error("An unexpected error occurred");
      }
    }
  }
  if (isFetching) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading job data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Job Posting</h1>
        <Button variant="outline" onClick={() => router.push("/admin/careers")} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Careers
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="basic" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Information</TabsTrigger>
            <TabsTrigger value="details">Job Details</TabsTrigger>
            <TabsTrigger value="lists">Requirements & Benefits</TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Update the basic details about this job posting.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      Job Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        className={errors.title ? "border-red-500" : ""}
                                        aria-describedby={errors.title ? "title-error" : undefined}
                                      />
                                      {errors.title && (
                                        <p id="title-error" className="text-sm text-red-500">
                                          {errors.title}
                                        </p>
                                      )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">
                      Department <span className="text-red-500">*</span>
                    </Label>
                     <Input
                                         id="department"
                                         name="department"
                                         value={formData.department}
                                         onChange={handleChange}
                                         className={errors.department ? "border-red-500" : ""}
                                         aria-describedby={errors.department ? "department-error" : undefined}
                                       />
                                       {errors.department && (
                                         <p id="department-error" className="text-sm text-red-500">
                                           {errors.department}
                                         </p>
                                       )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">
                      Location <span className="text-red-500">*</span>
                    </Label>
                  <Input
                                       id="location"
                                       name="location"
                                       value={formData.location}
                                       onChange={handleChange}
                                       className={errors.location ? "border-red-500" : ""}
                                       aria-describedby={errors.location ? "location-error" : undefined}
                                     />
                                     {errors.location && (
                                       <p id="location-error" className="text-sm text-red-500">
                                         {errors.location}
                                       </p>
                                     )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jobType">
                      Job Type <span className="text-red-500">*</span>
                    </Label>
                    <Select key={formData.jobType} value={formData.jobType} onValueChange={(value) => handleSelectChange("jobType", value)}>
                      <SelectTrigger className={errors.jobType ? "border-red-500" : ""}
                        aria-describedby={errors.jobType ? "jobType-error" : undefined}>
                        <SelectValue placeholder="Select job type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fullTime">Full-time</SelectItem>
                        <SelectItem value="partTime">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                        <SelectItem value="volunteer">Volunteer</SelectItem>
                      </SelectContent>
                    </Select>
                      {errors.jobType && (
                      <p id="jobType-error" className="text-sm text-red-500">
                        {errors.jobType}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salary">
                      Salary Range <span className="text-red-500">*</span>
                    </Label>
                    <Input
                                         id="salary"
                                         name="salary"
                                         value={formData.salary}
                                         onChange={handleChange}
                                         placeholder="e.g. $60,000 - $80,000"
                                         className={errors.salary ? "border-red-500" : ""}
                                         aria-describedby={errors.salary ? "salary-error" : undefined}
                                       />
                                       {errors.salary && (
                                         <p id="salary-error" className="text-sm text-red-500">
                                           {errors.salary}
                                         </p>
                                       )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deadline">
                      Application Deadline <span className="text-red-500">*</span>
                    </Label>
                   <Input
                                       id="deadline"
                                       name="deadline"
                                       type="date"
                                       value={formData.deadline}
                                       onChange={handleChange}
                                       className={errors.deadline ? "border-red-500" : ""}
                                       aria-describedby={errors.deadline ? "deadline-error" : undefined}
                                     />
                                     {errors.deadline && (
                                       <p id="deadline-error" className="text-sm text-red-500">
                                         {errors.deadline}
                                       </p>
                                     )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">
                      Status <span className="text-red-500">*</span>
                    </Label>
                    <Select key={formData.salary} value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
                      <SelectTrigger  className={errors.status ? "border-red-500" : ""}
                        aria-describedby={errors.status ? "status-error" : undefined}>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                     {errors.status && (
                      <p id="status-error" className="text-sm text-red-500">
                        {errors.status}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isUrgent"
                      checked={formData.isUrgent}
                      onCheckedChange={(checked) => handleCheckboxChange("isUrgent", checked as boolean)}
                        aria-describedby={errors.isUrgent ? "isUrgent-error" : undefined}
                    />
                    <Label htmlFor="isUrgent">Urgent Hiring</Label>
                  </div>
                   {errors.isUrgent && (
                    <p id="isUrgent-error" className="text-sm text-red-500">
                      {errors.isUrgent}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Job Details Tab */}
          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
                <CardDescription>Provide a detailed description of the job position.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Job Description <span className="text-red-500">*</span>
                  </Label>
                <Textarea
                                   id="description"
                                   name="description"
                                   value={formData.description}
                                   onChange={handleChange}
                                   rows={8}
                                   placeholder="Provide a comprehensive description of the job role, responsibilities, and expectations."
                                   className={errors.description ? "border-red-500" : ""}
                                   aria-describedby={errors.description ? "description-error" : undefined}
                                 />
                                 {errors.description && (
                                   <p id="description-error" className="text-sm text-red-500">
                                     {errors.description}
                                   </p>
                                 )}
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="email">Contact Email</Label>
                      <Input
                                         id="email"
                                         name="email"
                                         type="email"
                                         value={formData.email}
                                         onChange={handleChange}
                                         placeholder="Email for inquiries about this position"
                                         className={errors.email ? "border-red-500" : ""}
                                         aria-describedby={errors.email ? "email-error" : undefined}
                                       />
                                       {errors.email && (
                                         <p id="email-error" className="text-sm text-red-500">
                                           {errors.email}
                                         </p>
                                       )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Contact Phone</Label>
                     <Input
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Phone number for inquiries"
                                        className={errors.phone ? "border-red-500" : ""}
                                        aria-describedby={errors.phone ? "phone-error" : undefined}
                                      />
                                      {errors.phone && (
                                        <p id="phone-error" className="text-sm text-red-500">
                                          {errors.phone}
                                        </p>
                                      )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Requirements & Benefits Tab */}
          <TabsContent value="lists">
            <Card>
              <CardHeader>
                <CardTitle>Requirements & Benefits</CardTitle>
                <CardDescription>
                  List the requirements, responsibilities, and benefits for this position.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Requirements */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-medium">Requirements</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addListItem("requirements")}
                      className="flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Requirement
                    </Button>
                  </div>
                  <Separator />

                  {formData.requirements.map((requirement, index) => (
                    <div key={`req-${index}`} className="flex items-start gap-2">
                      <Input
                        value={requirement}
                        onChange={(e) => handleListItemChange("requirements", index, e.target.value)}
                        placeholder={`Requirement ${index + 1}`}
                        className={errors.requirementItem ? "border-red-500" : ""}
                        aria-describedby={errors.requirementItem ? "requirement-item-error" : undefined}/>
                      {formData.requirements.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeListItem("requirements", index)}
                          className="h-10 w-10 text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                     {(errors.requirements || errors.requirementItem) && (
                    <p id="requirements-error" className="text-sm text-red-500">
                      {errors.requirements || errors.requirementItem}
                    </p>
                  )}
                </div>

                {/* Responsibilities */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-medium">Responsibilities</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addListItem("responsibilities")}
                      className="flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Responsibility
                    </Button>
                  </div>
                  <Separator />

                  {formData.responsibilities.map((responsibility, index) => (
                    <div key={`resp-${index}`} className="flex items-start gap-2">
                      <Input
                        value={responsibility}
                        onChange={(e) => handleListItemChange("responsibilities", index, e.target.value)}
                        placeholder={`Responsibility ${index + 1}`}
                        className="flex-1"
                      />
                      {formData.responsibilities.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeListItem("responsibilities", index)}
                          className="h-10 w-10 text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                    {(errors.responsibilities || errors.responsibilityItem) && (
                    <p id="responsibility-error" className="text-sm text-red-500">
                      {errors.responsibilities || errors.responsibilityItem}
                    </p>
                  )}
                </div>

                {/* Benefits */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-medium">Benefits</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addListItem("benefits")}
                      className="flex items-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Benefit
                    </Button>
                  </div>
                  <Separator />

                  {formData.benefits.map((benefit, index) => (
                    <div key={`ben-${index}`} className="flex items-start gap-2">
                      <Input
                        value={benefit}
                        onChange={(e) => handleListItemChange("benefits", index, e.target.value)}
                        placeholder={`Benefit ${index + 1}`}
                        className={errors.benefitItem ? "border-red-500" : ""}
                        aria-describedby={errors.benefitItem ? "benefit-item-error" : undefined}
                      />
                      {formData.benefits.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeListItem("benefits", index)}
                          className="h-10 w-10 text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                    {(errors.benefits || errors.benefitItem) && (
                    <p id="benefits-error" className="text-sm text-red-500">
                      {errors.benefits || errors.benefitItem}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/careers")} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} className="flex items-center gap-2">
            {isPending ? "Saving..." : "Save Job Posting"}
            {!isPending && <Save className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  )
}