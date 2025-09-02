"use client"

import React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useVolunteerOppHooks } from "@/react-query/useVolunteer"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { z } from "zod"
import { ImageFileSchema, VolunteerOppFormData, VolunteerOppSchema } from "@/validator/volunteerOppValidator"

// Categories for selection
const categories = [
  { id: "research", name: "Research" },
  { id: "events", name: "Events" },
  { id: "communications", name: "Communications" },
  { id: "outreach", name: "Outreach" },
  { id: "development", name: "Development" },
]

// Locations for selection
const locations = [
  { id: "remote", name: "Remote" },
  { id: "washington-dc", name: "Washington DC" },
  { id: "hybrid", name: "Hybrid" },
]

// Statuses for selection
const statuses = [
  { id: "open", name: "Open" },
  { id: "closed", name: "Closed" },
  { id: "draft", name: "Draft" },
]



export default function EditVolunteerOpportunityPage({ params }: { params:Promise< { id: string }> }) {
  const router=useRouter();
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    commitment: "",
    duration: "",
    location: "",
    deadline: "",
    status: "",
    description: "",
    featured: false,
    isUrgent: false,
    responsibilities: [""],
    qualifications: [""],
    benefits: [""],
    image:null as File|null,
    applications: [],
    createdAt: "",
    updatedAt: "",
    isEdit:true,
  })

  const {id: opportunityId} = React.use(params);
  // Fetch opportunity data based on ID
const {useUpdateVolunteerOpp}=useVolunteerOppHooks();
const {mutate:updateVolunteerOpportunity,isPending}=useUpdateVolunteerOpp();//for updating the volunteer opportunity

const {useFetchVolunteerOppById}=useVolunteerOppHooks();
const {data:volunteerOpportunity}=useFetchVolunteerOppById(opportunityId);//for fetching the volunteer opportunity
  const [errors, setErrors] = useState<
    Partial<
      Record<
        | keyof VolunteerOppFormData
        | "qualificationItem"
        | "responsibilityItem"
        | "benefitItem",
        string
      >
    >
  >({});


  useEffect(() => {
    if (volunteerOpportunity) {
      setFormData({
        title: volunteerOpportunity?.data?.title,
        category: volunteerOpportunity?.data?.categories[0].name,
        commitment: volunteerOpportunity?.data?.timeCommitment,
        duration: volunteerOpportunity?.data?.duration,
        location: volunteerOpportunity?.data?.address,
        deadline: volunteerOpportunity?.data?.deadline.split("T")[0],
        status: volunteerOpportunity?.data?.status,
        description: volunteerOpportunity?.data?.description,
        featured: volunteerOpportunity?.data?.featured,
        isUrgent: volunteerOpportunity?.data?.isUrgent,
        responsibilities: volunteerOpportunity?.data?.responsibilities,
        qualifications: volunteerOpportunity?.data?.requirements,
        benefits: volunteerOpportunity?.data?.benefits,
       image: volunteerOpportunity?.data?.imageUrl || null, // Use placeholder instead of null
        applications: volunteerOpportunity?.data?.volunteerApplication,
        createdAt: volunteerOpportunity?.data?.createdAt,
        updatedAt: volunteerOpportunity?.data?.updatedAt,
        isEdit:true
      });
    }
  }, [volunteerOpportunity]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
       setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }));

  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }))
        setErrors((prev) => ({ ...prev, [name]: undefined }));

  }

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      try {
        ImageFileSchema.parse(file); // Use ImageFileSchema directly
        setFormData((prev:any) => ({ ...prev, image: file }));
        setErrors((prev) => ({ ...prev, image: undefined }));
      } catch (error) {
        if (error instanceof z.ZodError) {
          setErrors((prev) => ({ ...prev, image: error.errors[0].message }));
        }
      }
    } else {
      setFormData((prev) => ({ ...prev, image: prev.image })); // Retain existing image (string or null)
      setErrors((prev) => ({ ...prev, image: undefined }));
    }
  };

  const handleListItemChange = (
    listName: "responsibilities" | "qualifications" | "benefits",
    index: number,
    value: string,
  ) => {
    setFormData((prev) => {
      const newList = [...prev[listName]]
      newList[index] = value
      return { ...prev, [listName]: newList }
    })
    if (listName === "responsibilities") {
      setErrors((prev) => ({
        ...prev,
        [listName]: undefined,

        ["responsibilityItem"]: undefined,
      }));
    }

    setErrors((prev) => ({
      ...prev,
      [listName]: undefined,
      [`${listName.slice(0, -1)}Item`]: undefined,
    }));
  }

 const addListItem = (
    listName: "qualifications" | "responsibilities" | "benefits"
  ) => {
    const currentList = formData[listName];
    const lastItem = currentList[currentList.length - 1];
    if (lastItem === "") {
      if (listName === "responsibilities") {
        setErrors((prev) => ({
          ...prev,
          ["responsibilityItem"]:
            "Please fill in this field before adding a new one.",
        }));
        return;
      }
      setErrors((prev) => ({
        ...prev,
        [`${listName.slice(0, -1)}Item`]:
          "Please fill in this field before adding a new one.",
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [listName]: [...currentList, ""],
    }));
    if (listName === "responsibilities") {
      setErrors((prev) => ({
        ...prev,
        [listName]: undefined,
        ["responsibilityItem"]: undefined,
      }));
    }
    setErrors((prev) => ({
      ...prev,
      [listName]: undefined,
      [`${listName.slice(0, -1)}Item`]: undefined,
    }));
  };

   const removeListItem = (
    listName: "qualifications" | "responsibilities" | "benefits",
    index: number
  ) => {
    setFormData((prev) => {
      const newList = [...prev[listName]];
      newList.splice(index, 1);
      return { ...prev, [listName]: newList };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try{
            VolunteerOppSchema.parse(formData);
    const multiPartData = new FormData();
console.log("urg",formData.isUrgent);
    multiPartData.append("title", formData.title);
    multiPartData.append("categories", formData.category);
    multiPartData.append("timeCommitment", formData.commitment);
    multiPartData.append("duration", formData.duration);
    multiPartData.append("address", formData.location);
    multiPartData.append("deadline", formData.deadline);
    multiPartData.append("status", formData.status);
    multiPartData.append("description", formData.description);
    multiPartData.append("isUrgent", formData.isUrgent.toString());
    formData.responsibilities.forEach((responsibility) => {
      multiPartData.append("responsibilities[]", responsibility);
    })
    formData.qualifications.forEach((qualification) => {
      multiPartData.append("requirements[]", qualification);
    })
    formData.benefits.forEach((benefit) => {
      multiPartData.append("benefits[]", benefit);
    })
    if( formData.image instanceof File){
      multiPartData.append("volunteerOpp", formData.image!)
    }else{
      multiPartData.append("imageUrl",formData.image!)
    }

    updateVolunteerOpportunity({id: opportunityId, data:multiPartData},{
      onSuccess:(data)=>{
        toast.success(data.message);
        router.push('/admin/volunteer');
        
      },
      onError:(error)=>{
        toast.error(error.message)
      }}
    );}catch(error){
if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          title: fieldErrors.title?.[0],
          category: fieldErrors.category?.[0],
          commitment: fieldErrors.commitment?.[0],
          duration: fieldErrors.duration?.[0],
          location: fieldErrors.location?.[0],
          deadline: fieldErrors.deadline?.[0],
          status: fieldErrors.status?.[0],
          description: fieldErrors.description?.[0],
          isUrgent: fieldErrors.isUrgent?.[0],
          qualifications: fieldErrors.qualifications
            ? "At least one qualification is required"
            : undefined,
          qualificationItem: fieldErrors.qualifications?.some(
            (_, idx) => fieldErrors.qualifications?.[idx]?.[0]
          )
            ? "qualification cannot be empty"
            : undefined,
          responsibilities: fieldErrors.responsibilities?.[0]
            ? "At least one responsibility is required"
            : undefined,
          responsibilityItem: fieldErrors.responsibilities?.some(
            (_, idx) => fieldErrors.responsibilities?.[idx]?.[0]
          )
            ? "Responsibility cannot be empty"
            : undefined,
          benefits: fieldErrors.benefits?.[0]
            ? "At least one benefit is required"
            : undefined,
          benefitItem: fieldErrors.benefits?.some(
            (_, idx) => fieldErrors.benefits?.[idx]?.[0]
          )
            ? "Benefit cannot be empty"
            : undefined,
          image: fieldErrors.image?.[0],
        });
        console.log(error);
        toast.error("Please correct the form errors before submitting.");
      } else {
        toast.error("An unexpected error occurred");
      }
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Edit Volunteer Opportunity
          </h2>
          <p className="text-muted-foreground">
            Update the details of this volunteer opportunity
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/volunteer">
            <Button variant="outline" className="rounded-full">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="basic" className="rounded-full">
              Basic Information
            </TabsTrigger>
            <TabsTrigger value="details" className="rounded-full">
              Details
            </TabsTrigger>
            <TabsTrigger value="requirements" className="rounded-full">
              Requirements
            </TabsTrigger>
            <TabsTrigger value="media" className="rounded-full">
              Media
            </TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic" className="space-y-4 pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Update the basic details of the volunteer opportunity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Research Assistant - Healthcare Policy"
                      className={`rounded-full ${
                        errors.title ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.title ? "title-error" : undefined
                      }
                      required
                    />
                    {errors.title && (
                      <p id="title-error" className="text-sm text-red-500">
                        {errors.title}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      key={formData?.category}
                      value={formData?.category}
                      onValueChange={(value) =>
                        handleSelectChange("category", value)
                      }
                      required
                    >
                      <SelectTrigger
                        id="category"
                        className={`rounded-full ${
                          errors.category ? "border-red-500" : ""
                        }`}
                        aria-describedby={
                          errors.category ? "category-error" : undefined
                        }
                      >
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category?.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.category && (
                      <p id="category-error" className="text-sm text-red-500">
                        {errors.category}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="commitment">Time Commitment</Label>
                    <Input
                      id="commitment"
                      name="commitment"
                      value={formData.commitment}
                      onChange={handleInputChange}
                      placeholder="e.g., 10-15 hours/week"
                      className={`rounded-full ${
                        errors.commitment ? "border-red-500" : ""
                      }`}
                      required
                      aria-describedby={
                        errors.commitment ? "commitment-error" : undefined
                      }
                    />{" "}
                    {errors.commitment && (
                      <p id="commitment-error" className="text-sm text-red-500">
                        {errors.commitment}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      placeholder="e.g., 3-6 months"
                      className={`rounded-full ${
                        errors.duration ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.duration ? "duration-error" : undefined
                      }
                      required
                    />
                    {errors.duration && (
                      <p id="duration-error" className="text-sm text-red-500">
                        {errors.duration}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Select
                      key={formData?.location}
                      value={formData.location}
                      onValueChange={(value) =>
                        handleSelectChange("location", value)
                      }
                      required
                    >
                      <SelectTrigger
                        id="location"
                        className={`rounded-full ${
                          errors.location ? "border-red-500" : ""
                        }`}
                        aria-describedby={
                          errors.location ? "location-error" : undefined
                        }
                      >
                        <SelectValue placeholder="Select a location" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.location && (
                      <p id="location-error" className="text-sm text-red-500">
                        {errors.location}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Application Deadline</Label>

                    <Input
                      id="deadline"
                      name="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      placeholder="e.g., June 30, 2023"
                      min={(() => {
                        const today = new Date();
                        const minDate = new Date(
                          today.setDate(today.getDate() + 5)
                        );
                        return minDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
                      })()}
                      className={errors.deadline ? "border-red-500" : ""}
                      aria-describedby={
                        errors.deadline ? "deadline-error" : undefined
                      }
                    />
                    {errors.deadline && (
                      <p id="name-error" className="text-sm text-red-500">
                        {errors.deadline}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    key={formData?.status}
                    value={formData.status}
                    onValueChange={(value) =>
                      handleSelectChange("status", value)
                    }
                    required
                  >
                    <SelectTrigger
                      id="status"
                      className={`rounded-full ${
                        errors.status ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.status ? "status-error" : undefined
                      }
                    >
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status.id} value={status.id}>
                          {status.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.status && (
                    <p id="status-error" className="text-sm text-red-500">
                      {errors.status}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Provide a detailed description of the volunteer opportunity"
                    className={`min-h-[120px] rounded-xl ${
                      errors.description ? "border-red-500" : ""
                    }`}
                    required
                    aria-describedby={
                      errors.description ? "description-error" : undefined
                    }
                  />
                  {errors.description && (
                    <p id="description-error" className="text-sm text-red-500">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isUrgent"
                      checked={formData?.isUrgent}
                      onCheckedChange={(checked) =>
                        handleSwitchChange("isUrgent", checked)
                      }
                    />
                    <Label htmlFor="isUrgent">Urgent Opportunity</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Details Tab */}
          <TabsContent value="details" className="space-y-4 pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Responsibilities</CardTitle>
                <CardDescription>
                  List the responsibilities for this volunteer opportunity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData?.responsibilities?.map((responsibility, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={responsibility}
                      onChange={(e) =>
                        handleListItemChange(
                          "responsibilities",
                          index,
                          e.target.value
                        )
                      }
                      placeholder={`Responsibility ${index + 1}`}
                      className={`rounded-full ${
                        errors.responsibilityItem ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.responsibilityItem
                          ? "responsibility-item-error"
                          : undefined
                      }
                      required
                    />
                    {formData.responsibilities.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          removeListItem("responsibilities", index)
                        }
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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addListItem("responsibilities")}
                  className="rounded-full"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Responsibility
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Benefits</CardTitle>
                <CardDescription>
                  List the benefits for volunteers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData?.benefits?.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={benefit}
                      onChange={(e) =>
                        handleListItemChange("benefits", index, e.target.value)
                      }
                      placeholder={`Benefit ${index + 1}`}
                      className={`rounded-full ${
                        errors.benefitItem ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.benefitItem ? "benefit-item-error" : undefined
                      }
                      required
                    />
                    {formData?.benefits?.length > 1 && (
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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addListItem("benefits")}
                  className="rounded-full"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Benefit
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Requirements Tab */}
          <TabsContent value="requirements" className="space-y-4 pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Qualifications</CardTitle>
                <CardDescription>
                  List the qualifications required for this volunteer
                  opportunity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData?.qualifications?.map((qualification, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={qualification}
                      onChange={(e) =>
                        handleListItemChange(
                          "qualifications",
                          index,
                          e.target.value
                        )
                      }
                      placeholder={`Qualification ${index + 1}`}
                      className={`rounded-full ${
                        errors.responsibilityItem ? "border-red-500" : ""
                      }`}
                      aria-describedby={
                        errors.qualificationItem
                          ? "qualificatiom-item-error"
                          : undefined
                      }
                      required
                    />
                    {formData?.qualifications?.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeListItem("qualifications", index)}
                        className="h-10 w-10 text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                {(errors.qualifications || errors.qualificationItem) && (
                  <p id="qualifications-error" className="text-sm text-red-500">
                    {errors.qualifications || errors.qualificationItem}
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addListItem("qualifications")}
                  className="rounded-full"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Qualification
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media" className="space-y-4 pt-4">
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
                <CardDescription>
                  Upload images for the volunteer opportunity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="image">Featured Image</Label>
                  <div className="mb-4">
                    <p className="mb-2 text-sm text-muted-foreground">
                      Current image:
                    </p>
                    <div className="h-40 w-full overflow-hidden rounded-lg bg-gray-100">
                      <Image
                        src={
                          formData?.image instanceof File
                            ? URL.createObjectURL(formData?.image)
                            : formData?.image || "/placeholder.svg"
                        }
                        alt={formData.title}
                        className="h-full w-full object-cover"
                        width={1200}
                        height={600}
                      />
                    </div>
                  </div>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="rounded-full"
                  />
                  <p className="text-sm text-muted-foreground">
                    Recommended size: 1200 x 600 pixels. Max file size: 5MB.
                  </p>
                  {errors.image && (
                    <p id="image-error" className="text-sm text-red-500">
                      {errors.image}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end gap-2">
          <Link href="/admin/volunteer">
            <Button variant="outline" className="rounded-full">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={isPending}
            className="bg-blue-600 hover:bg-blue-700 rounded-full"
          >
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
