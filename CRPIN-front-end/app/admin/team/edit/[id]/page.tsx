"use client";

import React from "react";
import { useState, useEffect, useRef } from "react"; // Added useRef
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react"; // Added Upload
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { teamMemberHooks } from "@/react-query/useTeamMember";
import toast from "react-hot-toast";
import { teamMemberFormData, teamMemberSchema } from "@/validator/teamMemberValidator";
import { z } from "zod";

// Extract nested schemas for local validation
const educationSchema = teamMemberSchema.shape.education.unwrap().element;
const publicationSchema = teamMemberSchema.shape.publications.unwrap().element;
const projectSchema = teamMemberSchema.shape.projects.unwrap().element;
const expertiseSchema = teamMemberSchema.shape.expertise.unwrap().element;
export default function EditTeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);

  const router = useRouter();
const teamMemberHook=teamMemberHooks();
  // Fetch team member data
  const { data: teamMember, isFetching, error } = teamMemberHook.useFetchSingleTeamMember(id);

  // Initialize form data
  const [formData, setFormData] = useState({
    name: "",
    role: "",
    category: "staff",
    shortBio: "",
    fullBio: "",
    image: null as File | null,
    email: "",
    phone: "",
    twitter: "",
    linkedin: "",
    location: "",
    expertise: [] as string[],
    education: [] as { degree: string; institution: string; year: string }[],
    publications: [] as { title: string; journal: string; year: string }[],
    projects: [] as { name: string; location: string; year: string }[],
  });
  // State for errors
  const [errors, setErrors] = useState<
    Partial<
      Record<
        | keyof teamMemberFormData
        | "expertiseItem"
        | "educationDegree"
        | "educationInstitution"
        | "educationYear"
        | "publicationTitle"
        | "publicationJournal"
        | "publicationYear"
        | "projectName"
        | "projectLocation"
        | "projectYear"
        | "image",
        string
      >
    >
  >({});
  // Added: Ref for file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync formData with fetched teamMember data
  useEffect(() => {
    if (teamMember?.data) {
      const member = teamMember.data;
      setFormData({
        name: member.name || "",
        role: member.role || "",
        category: member.categories[0]?.name?.toLowerCase() ||"staff",
        shortBio: member.shortBio || "",
        fullBio: member.fullBio || "",
        image: null,
        email: member.email || "",
        phone: member.contactNumber || "",
        twitter: member.twitterUrl || "",
        linkedin: member.linkedInUrl || "",
        location: member.location || "",
        expertise: Array.isArray(member.expertise) ? member.expertise : [],
        education: Array.isArray(member.educations) ? member.educations : [],
        publications: Array.isArray(member.publications) ? member.publications : [],
        projects: Array.isArray(member.projects) ? member.projects : [],
      });
    }
  }, [teamMember]);

  useEffect(() => {
    console.log(formData.category);
  }, [formData]);

  // Update team member mutation
  const { mutate: updateTeamMember, isPending: isSubmitting } =teamMemberHook.useUpdateTeamMember();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };


   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    try {
      teamMemberSchema.shape.image.parse(file);
      setFormData((prev) => ({ ...prev, image: file }));
      setErrors((prev) => ({ ...prev, image: undefined }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors((prev) => ({ ...prev, image: error.errors[0].message }));
      }
    }
  };

  // Added: Handle image removal
  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
  };


   const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Expertise handlers
  const [newExpertise, setNewExpertise] = useState("");
  const addExpertise = () => {
    try {
      expertiseSchema.parse(newExpertise);
      setFormData((prev) => ({
        ...prev,
        expertise: [...prev.expertise, newExpertise.trim()],
      }));
      setNewExpertise("");
      setErrors((prev) => ({ ...prev, expertiseItem: undefined }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        setErrors((prev) => ({ ...prev, expertiseItem: error.errors[0].message }));
      }
    }
  };
  const removeExpertise = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      expertise: prev?.expertise?.filter((_, i) => i !== index),
    }));
  };

  // Education handlers
  const [newEducation, setNewEducation] = useState({ degree: "", institution: "", year: "" });
  const addEducation = () => {
    try {
      educationSchema.parse(newEducation);
      setFormData((prev) => ({
        ...prev,
        education: [...prev.education, { ...newEducation }],
      }));
      setNewEducation({ degree: "", institution: "", year: "" });
      setErrors((prev) => ({
        ...prev,
        educationDegree: undefined,
        educationInstitution: undefined,
        educationYear: undefined,
      }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors((prev) => ({
          ...prev,
          educationDegree: fieldErrors.degree?.[0],
          educationInstitution: fieldErrors.institution?.[0],
          educationYear: fieldErrors.year?.[0],
        }));
      }
    }
  };
  const removeEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      education: prev?.education?.filter((_, i) => i !== index),
    }));
  };

 // Publications handlers
  const [newPublication, setNewPublication] = useState({ title: "", journal: "", year: "" });
  const addPublication = () => {
    try {
      publicationSchema.parse(newPublication);
      setFormData((prev) => ({
        ...prev,
        publications: [...prev.publications, { ...newPublication }],
      }));
      setNewPublication({ title: "", journal: "", year: "" });
      setErrors((prev) => ({
        ...prev,
        publicationTitle: undefined,
        publicationJournal: undefined,
        publicationYear: undefined,
      }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors((prev) => ({
          ...prev,
          publicationTitle: fieldErrors.title?.[0],
          publicationJournal: fieldErrors.journal?.[0],
          publicationYear: fieldErrors.year?.[0],
        }));
      }
    }
  };
  const removePublication = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      publications: prev?.publications?.filter((_, i) => i !== index),
    }));
  };

 // Projects handlers
  const [newProject, setNewProject] = useState({ name: "", location: "", year: "" });
  const addProject = () => {
    try {
      projectSchema.parse(newProject);
      setFormData((prev) => ({
        ...prev,
        projects: [...prev.projects, { ...newProject }],
      }));
      setNewProject({ name: "", location: "", year: "" });
      setErrors((prev) => ({
        ...prev,
        projectName: undefined,
        projectLocation: undefined,
        projectYear: undefined,
      }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors((prev) => ({
          ...prev,
          projectName: fieldErrors.name?.[0],
          projectLocation: fieldErrors.location?.[0],
          projectYear: fieldErrors.year?.[0],
        }));
      }
    }
  };
  const removeProject = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev?.projects?.filter((_, i) => i !== index),
    }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      teamMemberSchema.parse(formData);
      const multipartFormData = new FormData();
      multipartFormData.append("name", formData.name);
      multipartFormData.append("role", formData.role);
      multipartFormData.append("category", formData.category);
      multipartFormData.append("shortBio", formData.shortBio);
      multipartFormData.append("fullBio", formData.fullBio);
      if (formData.image) {
        multipartFormData.append("teamMemberImage", formData.image);
      }
      multipartFormData.append("email", formData.email);
      if (formData.phone) {
        multipartFormData.append("phone", formData.phone);
      }
      if (formData.twitter) {
        multipartFormData.append("twitter", formData.twitter);
      }
      if (formData.linkedin) {
        multipartFormData.append("linkedin", formData.linkedin);
      }
      multipartFormData.append("location", formData.location);
      if (formData?.expertise?.length) {
        multipartFormData.append("expertise", JSON.stringify(formData.expertise));
      }
      if (formData?.education?.length) {
        multipartFormData.append("education", JSON.stringify(formData.education));
      }
      if (formData?.publications?.length) {
        multipartFormData.append("publications", JSON.stringify(formData.publications));
      }
      if (formData?.projects?.length) {
        multipartFormData.append("projects", JSON.stringify(formData.projects));
      }

      updateTeamMember(
        { id, data: multipartFormData },
        {
          onSuccess: (data) => {
            toast.success(data.message);
            router.push("/admin/team");
          },
          onError: (error: any) => {
            toast.error(error.message);
          },
        }
      );
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          name: fieldErrors.name?.[0],
          role: fieldErrors.role?.[0],
          category: fieldErrors.category?.[0],
          shortBio: fieldErrors.shortBio?.[0],
          fullBio: fieldErrors.fullBio?.[0],
          image: fieldErrors.image?.[0],
          email: fieldErrors.email?.[0],
          phone: fieldErrors.phone?.[0],
          twitter: fieldErrors.twitter?.[0],
          linkedin: fieldErrors.linkedin?.[0],
          location: fieldErrors.location?.[0],
          expertise: fieldErrors.expertise?.[0],
          education: fieldErrors.education?.[0]?.[0] ? "Invalid education entry" : undefined,
          publications: fieldErrors.publications?.[0]?.[0] ? "Invalid publication entry" : undefined,
          projects: fieldErrors.projects?.[0]?.[0] ? "Invalid project entry" : undefined,
        });
        toast.error("Please correct the form errors before submitting.");
      } else {
        toast.error("An unexpected error occurred");
      }
    }
  };

  if (isFetching) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading team member data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <p className="text-red-500">Error: {error.message || "Failed to load team member data."}</p>
          <Button
            variant="outline"
            onClick={() => router.push("/admin/team")}
            className="mt-4 flex items-center gap-2 rounded-full"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Team
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Team Member</h1>
       <Button
          variant="outline"
          onClick={() => {
            if (window.confirm("Are you sure you want to cancel? Unsaved changes will be lost.")) {
              router.push("/admin/team");
            }
          }}
          className="flex items-center gap-2 rounded-full"
          disabled={isSubmitting}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Team
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Member Information</CardTitle>
          <CardDescription>Update information for this team member.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Basic Information</h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className={`rounded-full ${errors.name ? "border-red-500" : ""}`}
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && (
                    <p id="name-error" className="text-sm text-red-500">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">
                    Role <span className="text-red-500">*</span>
                  </Label>
                      <Input
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                    className={`rounded-full ${errors.role ? "border-red-500" : ""}`}
                    aria-describedby={errors.role ? "role-error" : undefined}
                  />
                  {errors.role && (
                    <p id="role-error" className="text-sm text-red-500">
                      {errors.role}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">
                    Category <span className="text-red-500">*</span>
                  </Label>
                  <Select
                  key={formData.category}
                    value={formData.category}
                    onValueChange={(value) => handleSelectChange("category", value)}
                  >
                                <SelectTrigger
                      className={`rounded-full ${errors.category ? "border-red-500" : ""}`}
                      aria-describedby={errors.category ? "category-error" : undefined}
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="leadership">Leadership</SelectItem>
                      <SelectItem value="researchers">Researchers</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="advisors">Advisors</SelectItem>
                    </SelectContent>
                  </Select>
                      {errors.category && (
                    <p id="category-error" className="text-sm text-red-500">
                      {errors.category}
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
                    required
                    className={`rounded-full ${errors.location ? "border-red-500" : ""}`}
                    placeholder="City, Country"
                    aria-describedby={errors.location ? "location-error" : undefined}
                  />
                  {errors.location && (
                    <p id="location-error" className="text-sm text-red-500">
                      {errors.location}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                   <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={`rounded-full ${errors.email ? "border-red-500" : ""}`}
                    aria-describedby={errors.email ? "email-error" : undefined}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-sm text-red-500">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`rounded-full ${errors.phone ? "border-red-500" : ""}`}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                  />
                  {errors.phone && (
                    <p id="phone-error" className="text-sm text-red-500">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Updated File Input Section */}
                <div className="space-y-2">
                  <Label>Profile Image</Label>
                  <div className="flex flex-col items-start gap-4">
                    {/* Current Image */}
                    {teamMember?.data?.photoUrl && (
                      <div className="mb-2">
                        <Label>Current Image</Label>
                        <img
                          src={teamMember?.data?.photoUrl}
                          alt="Current profile"
                          className="h-24 w-24 rounded-full object-cover"
                        />
                      </div>
                    )}
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      id="image"
                      name="image"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                        aria-label="Upload profile image"
                      aria-describedby={errors.image ? "image-error" : undefined}
                    />
                    {/* Styled upload button */}
                    <Button
                      type="button"
                      variant="outline"
                      className="flex items-center gap-2 rounded-full"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4" />
                      Choose New Image
                    </Button>
                    {/* New image preview */}
                    {formData.image && (
                      <div className="relative flex items-center gap-4 rounded-lg border p-2">
                        <img
                          src={URL.createObjectURL(formData.image)}
                          alt="New profile preview"
                          className="h-24 w-24 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground">{formData.image.name}</p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-2 top-2 h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                          onClick={handleRemoveImage}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                        {errors.image && (
                      <p id="image-error" className="text-sm text-red-500">
                        {errors.image}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitter">Twitter URL</Label>
                    <Input
                    id="twitter"
                    name="twitter"
                    value={formData.twitter}
                    onChange={handleChange}
                    placeholder="https://twitter.com/username"
                    className={`rounded-full ${errors.twitter ? "border-red-500" : ""}`}
                    aria-describedby={errors.twitter ? "twitter-error" : undefined}
                  />
                  {errors.twitter && (
                    <p id="twitter-error" className="text-sm text-red-500">
                      {errors.twitter}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedin">LinkedIn URL</Label>
                                   <Input
                    id="linkedin"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                    className={`rounded-full ${errors.linkedin ? "border-red-500" : ""}`}
                    aria-describedby={errors.linkedin ? "linkedin-error" : undefined}
                  />
                  {errors.linkedin && (
                    <p id="linkedin-error" className="text-sm text-red-500">
                      {errors.linkedin}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Bio Information */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Biography</h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="shortBio">
                    Short Bio <span className="text-red-500">*</span>
                    <span className="ml-1 text-xs text-muted-foreground">(Brief summary for listings)</span>
                  </Label>
                 <Textarea
                    id="shortBio"
                    name="shortBio"
                    value={formData.shortBio}
                    onChange={handleChange}
                    rows={2}
                    required
                    className={`rounded-xl ${errors.shortBio ? "border-red-500" : ""}`}
                    placeholder="Brief professional summary (1-2 sentences)"
                    aria-describedby={errors.shortBio ? "shortBio-error" : undefined}
                  />
                  {errors.shortBio && (
                    <p id="shortBio-error" className="text-sm text-red-500">
                      {errors.shortBio}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullBio">
                    Full Biography <span className="text-red-500">*</span>
                    <span className="ml-1 text-xs text-muted-foreground">(Detailed information for profile page)</span>
                  </Label>
                                   <Textarea
                    id="fullBio"
                    name="fullBio"
                    value={formData.fullBio}
                    onChange={handleChange}
                    rows={6}
                    required
                    className={`rounded-xl ${errors.fullBio ? "border-red-500" : ""}`}
                    placeholder="Detailed professional biography"
                    aria-describedby={errors.fullBio ? "fullBio-error" : undefined}
                  />
                  {errors.fullBio && (
                    <p id="fullBio-error" className="text-sm text-red-500">
                      {errors.fullBio}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Expertise */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Expertise & Skills</h3>
              <div className="space-y-4">
                  {errors.expertise && (
                  <p id="expertise-error" className="text-sm text-red-500">
                    {errors.expertise}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {formData.expertise.map((item, index) => (
                    <div key={index} className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm">
                      {item}
                      <button
                        type="button"
                        onClick={() => removeExpertise(index)}
                        className="ml-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
    <div className="space-y-2">
                <div className="flex gap-2">
                     <Input
                      value={newExpertise}
                      onChange={(e) => {
                        setNewExpertise(e.target.value);
                        setErrors((prev) => ({ ...prev, expertiseItem: undefined }));
                      }}
                      placeholder="Add expertise or skill"
                      className={`rounded-full ${errors.expertiseItem ? "border-red-500" : ""}`}
                      aria-describedby={errors.expertiseItem ? "expertiseItem-error" : undefined}
                    />
                    <Button type="button" onClick={addExpertise} variant="outline" size="icon" className="rounded-full">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {errors.expertiseItem && (
                    <p id="expertiseItem-error" className="text-sm text-red-500">
                      {errors.expertiseItem}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Education */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Education</h3>
              <div className="space-y-4">
                                {errors.education && (
                  <p id="education-error" className="text-sm text-red-500">
                    {errors.education}
                  </p>
                )}
                {formData.education.map((edu, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-lg border p-3">
                    <div className="flex-1 space-y-1">
                      <div className="font-medium">{edu.degree}</div>
                      <div className="text-sm text-muted-foreground">
                        {edu.institution}, {edu.year}
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={() => removeEducation(index)}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                    >
                  <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Card className="border-dashed">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <Label htmlFor="newEduDegree">Degree</Label>
                        <Input
                          id="newEduDegree"
                          value={newEducation.degree}
                                                 onChange={(e) => {
                            setNewEducation({ ...newEducation, degree: e.target.value });
                            setErrors((prev) => ({ ...prev, educationDegree: undefined }));
                          }}
                          placeholder="M.D., Ph.D., etc."
                          className={`mt-1 rounded-full ${errors.educationDegree ? "border-red-500" : ""}`}
                          aria-describedby={errors.educationDegree ? "educationDegree-error" : undefined}
                        />
                                                {errors.educationDegree && (
                          <p id="educationDegree-error" className="text-sm text-red-500">
                            {errors.educationDegree}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newEduInstitution">Institution</Label>
                        <Input
                          id="newEduInstitution"
                          value={newEducation.institution}
                          onChange={(e) => {
                            setNewEducation({ ...newEducation, institution: e.target.value });
                            setErrors((prev) => ({ ...prev, educationInstitution: undefined }));
                          }}
                          placeholder="University name"
                          className={`mt-1 rounded-full ${errors.educationInstitution ? "border-red-500" : ""}`}
                          aria-describedby={errors.educationInstitution ? "educationInstitution-error" : undefined}
                        />
                        {errors.educationInstitution && (
                          <p id="educationInstitution-error" className="text-sm text-red-500">
                            {errors.educationInstitution}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="newEduYear">Year</Label>
                        <Input
                          id="newEduYear"
                          value={newEducation.year}
                           onChange={(e) => {
                            setNewEducation({ ...newEducation, year: e.target.value });
                            setErrors((prev) => ({ ...prev, educationYear: undefined }));
                          }}
                          placeholder="2010"
                          className={`mt-1 rounded-full ${errors.educationYear ? "border-red-500" : ""}`}
                          aria-describedby={errors.educationYear ? "educationYear-error" : undefined}
                        />
                        {errors.educationYear && (
                          <p id="educationYear-error" className="text-sm text-red-500">
                            {errors.educationYear}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button type="button" onClick={addEducation} variant="outline" className="mt-4 rounded-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Education
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Publications */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Publications</h3>
              <div className="space-y-4">
                                {errors.publications && (
                  <p id="publications-error" className="text-sm text-red-500">
                    {errors.publications}
                  </p>
                )}
                {formData.publications.map((pub, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-lg border p-3">
                    <div className="flex-1 space-y-1">
                      <div className="font-medium">{pub.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {pub.journal}, {pub.year}
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={() => removePublication(index)}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Card className="border-dashed">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <Label htmlFor="newPubTitle">Title</Label>
                        <Input
                          id="newPubTitle"
                          value={newPublication.title}
                                                   onChange={(e) => {
                            setNewPublication({ ...newPublication, title: e.target.value });
                            setErrors((prev) => ({ ...prev, publicationTitle: undefined }));
                          }}
                          placeholder="Publication title"
                          className={`mt-1 rounded-full ${errors.publicationTitle ? "border-red-500" : ""}`}
                          aria-describedby={errors.publicationTitle ? "publicationTitle-error" : undefined}
                        />
                        {errors.publicationTitle && (
                          <p id="publicationTitle-error" className="text-sm text-red-500">
                            {errors.publicationTitle}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="newPubYear">Year</Label>
                        <Input
                          id="newPubYear"
                          value={newPublication.year}
                            onChange={(e) => {
                            setNewPublication({ ...newPublication, year: e.target.value });
                            setErrors((prev) => ({ ...prev, publicationYear: undefined }));
                          }}
                          placeholder="2022"
                          className={`mt-1 rounded-full ${errors.publicationYear ? "border-red-500" : ""}`}
                          aria-describedby={errors.publicationYear ? "publicationYear-error" : undefined}
                        />
                        {errors.publicationYear && (
                          <p id="publicationYear-error" className="text-sm text-red-500">
                            {errors.publicationYear}
                          </p>
                        )}
                      </div>
                      <div className="md:col-span-3">
                        <Label htmlFor="newPubJournal">Journal/Publication</Label>
                        <Input
                          id="newPubJournal"
                          value={newPublication.journal}
                                                   onChange={(e) => {
                            setNewPublication({ ...newPublication, journal: e.target.value });
                            setErrors((prev) => ({ ...prev, publicationJournal: undefined }));
                          }}
                          placeholder="Journal or publication name"
                          className={`mt-1 rounded-full ${errors.publicationJournal ? "border-red-500" : ""}`}
                          aria-describedby={errors.publicationJournal ? "publicationJournal-error" : undefined}
                        />
                        {errors.publicationJournal && (
                          <p id="publicationJournal-error" className="text-sm text-red-500">
                            {errors.publicationJournal}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button type="button" onClick={addPublication} variant="outline" className="mt-4 rounded-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Publication
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Projects */}
            <div>
              <h3 className="mb-4 text-lg font-medium">Projects</h3>
              <div className="space-y-4">
                   {errors.projects && (
                  <p id="projects-error" className="text-sm text-red-500">
                    {errors.projects}
                  </p>
                )}
                {formData.projects.map((proj, index) => (
                  <div key={index} className="flex items-center gap-2 rounded-lg border p-3">
                    <div className="flex-1 space-y-1">
                      <div className="font-medium">{proj.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {proj.location}, {proj.year}
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={() => removeProject(index)}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                <Card className="border-dashed">
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <Label htmlFor="newProjName">Project Name</Label>
                        <Input
                          id="newProjName"
                          value={newProject.name}
                            onChange={(e) => {
                            setNewProject({ ...newProject, name: e.target.value });
                            setErrors((prev) => ({ ...prev, projectName: undefined }));
                          }}
                          placeholder="Project Name"
                          className={`mt-1 rounded-full ${errors.projectName ? "border-red-500" : ""}`}
                          aria-describedby={errors.projectName ? "projectName-error" : undefined}
                        />
                        {errors.projectName && (
                          <p id="projectName-error" className-error className="text-sm text-red-500">{errors.projectName}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="newProjYear">Year/Period</Label>
                        <Input
                          id="newProjYear"
                          value={newProject.year}
                                                   onChange={(e) => {
                            setNewProject((prev) => ({ ...prev, year: e.target.value }));
                            setErrors((prev) => ({ ...prev, projectYear: undefined }));
                          }}
                          placeholder="2020 or 2020-2022"
                          className={`mt-1 rounded-full ${errors.projectYear ? "border-red-500" : ""}`}
                          aria-describedby={errors.projectYear ? "projectYear-error" : undefined}
                        />
                        {errors.projectYear && (
                          <p id="projectYear-error" className="text-sm text-red-500">{errors.projectYear}</p>
                        )}

                      </div>
                      <div className="md:col-span-3">
                        <Label htmlFor="newProjLocation">Location</Label>
                        <Input
                          id="newProjLocation"
                          value={newProject.location}
                           onChange={(e) => {
                            setNewProject({ ...newProject, location: e.target.value });
                            setErrors((prev) => ({ ...prev, projectLocation: undefined }));
                          }}
                          placeholder="Project location"
                          className={`mt-1 rounded-full ${errors.projectLocation ? "border-red-500" : ""}`}
                          aria-describedby={errors.projectLocation ? "projectLocation-error" : undefined}
                        />
                        {errors.projectLocation && (
                          <p id="projectLocation-error" className="text-sm text-red-500">{errors.projectLocation}</p>
                        )}
                      </div>
                    </div>
                    <Button type="button" onClick={addProject} variant="outline" className="mt-4 rounded-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Project
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/team")}
                disabled={isSubmitting}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-full"
              >
                {isSubmitting ? "Saving..." : "Save Team Member"}
                {!isSubmitting && <Save className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}