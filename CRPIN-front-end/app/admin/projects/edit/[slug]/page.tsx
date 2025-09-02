"use client";

import type React from "react";
import { use, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Plus, Save, Trash, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { projectHooks } from "@/react-query/useProject";
import toast from "react-hot-toast";
import { z, ZodError } from "zod";
import { projectSchema, ProjectFormData } from "@/validator/projectValidator"; // Adjust the import path as needed

interface RelatedResource {
  title: string;
  url: string;
}

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export default function EditProjectPage({ params }: ProjectPageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const projectHook = projectHooks();
  const { data: Project, isFetching: isFetchingProject } =
    projectHook.useFetchProjectById(slug);
  const { mutate: updateProject } = projectHook.useUpdateProject();
  const project = Project?.data;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dataFetched, setDataFetched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // State for list-based fields
  const [projectGoals, setProjectGoals] = useState<string[]>([]);
  const [projectObjectives, setProjectObjectives] = useState<string[]>([]);
  const [successMetrics, setSuccessMetrics] = useState<string[]>([]);
  const [teamMembers, setTeamMembers] = useState<{ name: string; role: string }[]>([]);
  const [relatedResources, setRelatedResources] = useState<
    { title: string; url: string }[]
  >([]);
  const [upcomingEvents, setUpcomingEvents] = useState<
    { title: string; date: string }[]
  >([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const addImageRef = useRef<HTMLInputElement>(null);

  const [projectData, setProjectData] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    fullDescription: "",
    categories: "",
    status: "",
    timeline: "",
    address: "",
    budget: "",
    imageUrl: "",
    background: "",
    methodology: "",
    beneficiaries: "",
    impact: "",
    isFeatured: false,
  });

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const isDDMMYYYY = /^\d{2}\/\d{2}\/\d{4}$/.test(dateString);
    if (isDDMMYYYY) return dateString;
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "";
      const year = date.getUTCFullYear();
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const day = String(date.getUTCDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
  };

  // Fetch project data
  useEffect(() => {
    if (isFetchingProject) return;
    if (!project && dataFetched) return;

    try {
      if (project) {
        const updatedUpcomingEvents =
          project.upcomingEvents?.map((event: any) => ({
            ...event,
            date: formatDate(event.date),
          })) || [];

        setProjectData({
          title: project.title || "",
          slug: project.slug || "",
          shortDescription: project.shortDescription || "",
          fullDescription: project.fullDescription || "",
          categories:
            project.categories
              ?.map((category: any) => category.name)
              .join(", ") || "",
          status: project.status || "Active",
          timeline: project.timeline || "",
          address: project.address || "",
          budget: project.budget || "",
          imageUrl: project.imageUrl || "",
          background: project.background || "",
          methodology: project.methodology || "",
          beneficiaries: project.beneficiaries || "",
          impact: project.impact || "",
          isFeatured: project.isFeatured || false,
        });

        if (project.imageUrl) {
          setImagePreview(project.imageUrl);
        }

        setProjectGoals(project.projectGoals || []);
        setProjectObjectives(project.projectObjectives || []);
        setSuccessMetrics(project.successMetrics || []);
        setTeamMembers(
          project.projectTeam?.newMembers?.map((member: any) => ({
            name: member.name || "",
            role: member.designation || "",
          })) || []
        );
        setRelatedResources(project.relatedResources || []);
        setUpcomingEvents(updatedUpcomingEvents);
      } else {
        toast.error("Project not found");
        router.push("/admin/projects");
      }
    } catch (error) {
      toast.error("Failed to load project data");
    } finally {
      setIsLoading(false);
      setDataFetched(true);
    }
  }, [isFetchingProject, project, dataFetched, router]);

  useEffect(() => {
    setIsLoading(isFetchingProject || !dataFetched);
  }, [isFetchingProject, dataFetched]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProjectData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setProjectData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setProjectData((prev) => ({ ...prev, [name]: checked }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Handlers for list-based fields
  const addGoal = () => {
    setProjectGoals((prev) => [...prev, ""]);
    setErrors((prev) => ({ ...prev, projectGoals: "" }));
  };

  const updateGoal = (index: number, value: string) => {
    setProjectGoals((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
    setErrors((prev) => ({ ...prev, [`projectGoals.${index}`]: "" }));
  };

  const removeGoal = (index: number) => {
    setProjectGoals((prev) => prev.filter((_, i) => i !== index));
  };

  const addObjective = () => {
    setProjectObjectives((prev) => [...prev, ""]);
    setErrors((prev) => ({ ...prev, projectObjectives: "" }));
  };

  const updateObjective = (index: number, value: string) => {
    setProjectObjectives((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
    setErrors((prev) => ({ ...prev, [`projectObjectives.${index}`]: "" }));
  };

  const removeObjective = (index: number) => {
    setProjectObjectives((prev) => prev.filter((_, i) => i !== index));
  };

  const addMetric = () => {
    setSuccessMetrics((prev) => [...prev, ""]);
    setErrors((prev) => ({ ...prev, successMetrics: "" }));
  };

  const updateMetric = (index: number, value: string) => {
    setSuccessMetrics((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
    setErrors((prev) => ({ ...prev, [`successMetrics.${index}`]: "" }));
  };

  const removeMetric = (index: number) => {
    setSuccessMetrics((prev) => prev.filter((_, i) => i !== index));
  };

  const addTeamMember = () => {
    setTeamMembers((prev) => [...prev, { name: "", role: "" }]);
    setErrors((prev) => ({ ...prev, projectTeam: "" }));
  };

  const updateTeamMember = (
    index: number,
    field: "name" | "role",
    value: string
  ) => {
    setTeamMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    setErrors((prev) => ({
      ...prev,
      [`projectTeam.newMembers.${index}.${field === "role" ? "designation" : "name"}`]: "",
    }));
  };

  const removeTeamMember = (index: number) => {
    setTeamMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const addResource = () => {
    setRelatedResources((prev) => [...prev, { title: "", url: "" }]);
    setErrors((prev) => ({ ...prev, relatedResources: "" }));
  };

  const updateResource = (
    index: number,
    field: "title" | "url",
    value: string
  ) => {
    setRelatedResources((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    setErrors((prev) => ({ ...prev, [`relatedResources.${index}.${field}`]: "" }));
  };

  const removeResource = (index: number) => {
    setRelatedResources((prev) => prev.filter((_, i) => i !== index));
  };

  const addEvent = () => {
    setUpcomingEvents((prev) => [...prev, { title: "", date: "" }]);
    setErrors((prev) => ({ ...prev, upcomingEvents: "" }));
  };

  const updateEvent = (
    index: number,
    field: "title" | "date",
    value: string
  ) => {
    setUpcomingEvents((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    setErrors((prev) => ({ ...prev, [`upcomingEvents.${index}.${field}`]: "" }));
  };

  const removeEvent = (index: number) => {
    setUpcomingEvents((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    try {
      const formData = {
        ...projectData,
        projectGoals: projectGoals.filter((goal) => goal.trim() !== ""),
        projectObjectives: projectObjectives.filter((obj) => obj.trim() !== ""),
        successMetrics: successMetrics.filter((metric) => metric.trim() !== ""),
        projectTeam: {
          newMembers: teamMembers.filter(
            (member) => member.name.trim() !== "" || member.role.trim() !== ""
          ),
          members: [],
        },
        relatedResources: relatedResources.filter(
          (resource) => resource.title.trim() !== "" || resource.url.trim() !== ""
        ),
        upcomingEvents: upcomingEvents.filter(
          (event) => event.title.trim() !== "" || event.date.trim() !== ""
        ),
        imageFile,
      };

      const validationResult = projectSchema.safeParse(formData);
      if (!validationResult.success) {
        const fieldErrors: Record<string, string> = {};
        validationResult.error.errors.forEach((error:any) => {
          const field = error.path.join(".");
          fieldErrors[field] = error.message;
        });
        setErrors(fieldErrors);
        return false;
      }
      setErrors({});
      return true;
    } catch (error) {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    if (!validateForm()) {
      toast.error("Please fix the error before submitting");
      setIsSubmitting(false);
      return;
    }

    try {
      let updatedProjectData = { ...projectData };
      if (
        !updatedProjectData.slug.trim() ||
        updatedProjectData.slug.trim() === ""
      ) {
        const generatedSlug = updatedProjectData.title
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "");
        updatedProjectData = { ...updatedProjectData, slug: generatedSlug };
      }

      const categoriesArray = updatedProjectData.categories
        .split(",")
        .map((cat) => cat.trim())
        .filter((cat) => cat);

      const completeData = {
        ...updatedProjectData,
        categories: categoriesArray,
        projectGoals,
        projectObjectives,
        successMetrics,
        projectTeam: {
          newMembers: teamMembers.map((member) => ({
            name: member.name,
            designation: member.role,
          })),
          members: [],
        },
        relatedResources,
        upcomingEvents,
      };

      const multipartFormData = new FormData();
      for (const [key, value] of Object.entries(completeData)) {
        if (value !== null && value !== undefined) {
          if (
            key === "projectGoals" ||
            key === "projectObjectives" ||
            key === "successMetrics" ||
            key === "categories"
          ) {
            (value as string[]).forEach((item, index) => {
              multipartFormData.append(`${key}[${index}]`, item);
            });
          } else if (key === "relatedResources" || key === "upcomingEvents") {
            (value as any[]).forEach((item, index) => {
              if (key === "relatedResources") {
                multipartFormData.append(
                  `${key}[${index}][title]`,
                  (item as RelatedResource).title
                );
                multipartFormData.append(
                  `${key}[${index}][url]`,
                  (item as RelatedResource).url
                );
              } else if (key === "upcomingEvents") {
                multipartFormData.append(
                  `${key}[${index}][title]`,
                  (item as { title: string; date: string }).title
                );
                multipartFormData.append(
                  `${key}[${index}][date]`,
                  (item as { title: string; date: string }).date
                );
              }
            });
          } else if (key === "projectTeam") {
            (value as {
              newMembers: { name: string; designation: string }[];
              members: any[];
            }).newMembers.forEach((item, index) => {
              multipartFormData.append(
                `projectTeam[newMembers][${index}][name]`,
                item.name
              );
              multipartFormData.append(
                `projectTeam[newMembers][${index}][designation]`,
                item.designation
              );
            });
            (value as {
              newMembers: { name: string; designation: string }[];
              members: any[];
            }).members.forEach((id, index) => {
              multipartFormData.append(`projectTeam[members][${index}]`, id);
            });
          } else if (
            typeof value === "string" ||
            typeof value === "number" ||
            typeof value === "boolean"
          ) {
            multipartFormData.append(key, value.toString());
          }
        }
      }

      if (imageFile) {
        multipartFormData.append("project", imageFile);
      }

      updateProject(
        { slug, multipartFormData },
        {
          onSuccess: (data: any) => {
            toast.success(data?.message || "Project updated successfully");
            router.push("/admin/projects");
          },
          onError: (error: any) => {
            toast.error(error.message || "Failed to update project");
          },
          onSettled: () => {
            setIsSubmitting(false);
            if (imagePreview) {
              URL.revokeObjectURL(imagePreview);
              setImagePreview(null);
            }
            setImageFile(null);
          },
        }
      );
    } catch (error) {
      toast.error("Failed to update project. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (isFetchingProject || isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Edit Project</h1>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center h-64">
              <p>Loading project data...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Project</h1>
        <Button
          variant="outline"
          onClick={() => router.push("/admin/projects")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
          <CardDescription>
            Update project details and information.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Basic Information</h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Project Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    value={projectData.title}
                    onChange={handleChange}
                    required
                  />
                  {errors.title && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.title}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug (URL-friendly name)</Label>
                  <Input
                    id="slug"
                    name="slug"
                    value={projectData.slug}
                    onChange={handleChange}
                    placeholder="e.g., project-name (leave blank to generate from title)"
                  />
                  {errors.slug && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.slug}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categories">
                    Categories (comma-separated, e.g., Healthcare,Education)
                  </Label>
                  <Input
                    id="categories"
                    name="categories"
                    value={projectData.categories}
                    onChange={handleChange}
                    placeholder="e.g., Healthcare, Education"
                  />
                  {errors.categories && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.categories}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">
                    Status <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={projectData.status}
                    onValueChange={(value) =>
                      handleSelectChange("status", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Planning">Planning</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.status && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.status}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeline">Timeline</Label>
                  <Input
                    id="timeline"
                    name="timeline"
                    value={projectData.timeline}
                    onChange={handleChange}
                    placeholder="e.g., 2023 - Present"
                  />
                  {errors.timeline && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.timeline}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Location</Label>
                  <Input
                    id="address"
                    name="address"
                    value={projectData.address}
                    onChange={handleChange}
                    placeholder="e.g., Global, Kenya, etc."
                  />
                  {errors.address && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    name="budget"
                    value={projectData.budget}
                    onChange={handleChange}
                    placeholder="e.g., $100,000"
                  />
                  {errors.budget && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.budget}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Image</Label>
                  <Input
                    type="file"
                    ref={addImageRef}
                    id="imageUrl"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setImageFile(file);
                        const previewUrl = URL.createObjectURL(file);
                        setImagePreview(previewUrl);
                        setErrors((prev) => ({ ...prev, imageFile: "" }));
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-auto px-3"
                    onClick={(e) => {
                      e.preventDefault();
                      addImageRef.current?.click();
                    }}
                  >
                    <Upload className="mr-2 h-4 w-4" /> Upload Image
                  </Button>
                  {imagePreview && (
                    <div className="mt-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-32 rounded-lg"
                      />
                    </div>
                  )}
                  {errors.imageFile && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.imageFile}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shortDescription">
                  Short Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="shortDescription"
                  name="shortDescription"
                  value={projectData.shortDescription}
                  onChange={handleChange}
                  rows={2}
                  required
                />
                {errors.shortDescription && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.shortDescription}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullDescription">
                  Full Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="fullDescription"
                  name="fullDescription"
                  value={projectData.fullDescription}
                  onChange={handleChange}
                  rows={5}
                  required
                />
                {errors.fullDescription && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.fullDescription}
                  </p>
                )}
              </div>
            </div>

            {/* Project Details Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Project Details</h3>

              <div className="space-y-2">
                <Label htmlFor="background">Background</Label>
                <Textarea
                  id="background"
                  name="background"
                  value={projectData.background}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Provide context and background information about this project."
                />
                {errors.background && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.background}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="methodology">Methodology</Label>
                <Textarea
                  id="methodology"
                  name="methodology"
                  value={projectData.methodology}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe the approach and methods used in this project."
                />
                {errors.methodology && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.methodology}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="beneficiaries">Beneficiaries</Label>
                <Textarea
                  id="beneficiaries"
                  name="beneficiaries"
                  value={projectData.beneficiaries}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe who benefits from this project and how."
                />
                {errors.beneficiaries && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.beneficiaries}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="impact">Impact</Label>
                <Textarea
                  id="impact"
                  name="impact"
                  value={projectData.impact}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe the impact and outcomes of this project."
                />
                {errors.impact && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.impact}
                  </p>
                )}
              </div>
            </div>

            {/* Goals Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Project Goals</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addGoal}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Goal
                </Button>
              </div>

              {projectGoals.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No projectGoals added yet. Click "Add Goal" to add one.
                </p>
              ) : (
                <div className="space-y-3">
                  {projectGoals.map((goal, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 flex-col"
                    >
                      <div className="flex items-start gap-2 w-full">
                        <Input
                          value={goal}
                          onChange={(e) => updateGoal(index, e.target.value)}
                          placeholder="Enter a project goal"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeGoal(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {errors[`projectGoals.${index}`] && (
                        <p className="text-sm text-red-600 flex items-center gap-1 w-full">
                          <AlertCircle className="h-4 w-4" />
                          {errors[`projectGoals.${index}`]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Objectives Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Project Objectives</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addObjective}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Objective
                </Button>
              </div>

              {projectObjectives.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No projectObjectives added yet. Click "Add Objective" to add
                  one.
                </p>
              ) : (
                <div className="space-y-3">
                  {projectObjectives.map((objective, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 flex-col"
                    >
                      <div className="flex items-start gap-2 w-full">
                        <Input
                          value={objective}
                          onChange={(e) =>
                            updateObjective(index, e.target.value)
                          }
                          placeholder="Enter a project objective"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeObjective(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {errors[`projectObjectives.${index}`] && (
                        <p className="text-sm text-red-600 flex items-center gap-1 w-full">
                          <AlertCircle className="h-4 w-4" />
                          {errors[`projectObjectives.${index}`]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Success Metrics Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Success Metrics</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addMetric}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Metric
                </Button>
              </div>

              {successMetrics.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No successMetrics added yet. Click "Add Metric" to add one.
                </p>
              ) : (
                <div className="space-y-3">
                  {successMetrics.map((metric, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 flex-col"
                    >
                      <div className="flex items-start gap-2 w-full">
                        <Input
                          value={metric}
                          onChange={(e) => updateMetric(index, e.target.value)}
                          placeholder="Enter a success metric"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMetric(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {errors[`successMetrics.${index}`] && (
                        <p className="text-sm text-red-600 flex items-center gap-1 w-full">
                          <AlertCircle className="h-4 w-4" />
                          {errors[`successMetrics.${index}`]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Team Members Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Project Team</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addTeamMember}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Team Member
                </Button>
              </div>

              {teamMembers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No team members added yet. Click "Add Team Member" to add one.
                </p>
              ) : (
                <div className="space-y-3">
                  {teamMembers.map((member, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="grid grid-cols-2 gap-2 flex-1">
                          <Input
                            value={member.name}
                            onChange={(e) =>
                              updateTeamMember(index, "name", e.target.value)
                            }
                            placeholder="Name"
                          />
                          <Input
                            value={member.role}
                            onChange={(e) =>
                              updateTeamMember(index, "role", e.target.value)
                            }
                            placeholder="Role"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeTeamMember(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {(errors[`projectTeam.newMembers.${index}.name`] ||
                        errors[
                          `projectTeam.newMembers.${index}.designation`
                        ]) && (
                        <div className="space-y-1">
                          {errors[`projectTeam.newMembers.${index}.name`] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors[`projectTeam.newMembers.${index}.name`]}
                            </p>
                          )}
                          {errors[
                            `projectTeam.newMembers.${index}.designation`
                          ] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {
                                errors[
                                  `projectTeam.newMembers.${index}.designation`
                                ]
                              }
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Related Resources Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Related Resources</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addResource}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Resource
                </Button>
              </div>

              {relatedResources.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No relatedResources added yet. Click "Add Resource" to add
                  one.
                </p>
              ) : (
                <div className="space-y-3">
                  {relatedResources.map((resource, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="grid grid-cols-2 gap-2 flex-1">
                          <Input
                            value={resource.title}
                            onChange={(e) =>
                              updateResource(index, "title", e.target.value)
                            }
                            placeholder="Title"
                          />
                          <Input
                            value={resource.url}
                            onChange={(e) =>
                              updateResource(index, "url", e.target.value)
                            }
                            placeholder="URL"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeResource(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {(errors[`relatedResources.${index}.title`] ||
                        errors[`relatedResources.${index}.url`]) && (
                        <div className="space-y-1">
                          {errors[`relatedResources.${index}.title`] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors[`relatedResources.${index}.title`]}
                            </p>
                          )}
                          {errors[`relatedResources.${index}.url`] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors[`relatedResources.${index}.url`]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Events Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Upcoming Events</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEvent}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Add Event
                </Button>
              </div>
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No upcomingEvents added yet. Click "Add Event" to add one.
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingEvents.map((event, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="grid grid-cols-2 gap-2 flex-1">
                          <Input
                            value={event.title}
                            onChange={(e) =>
                              updateEvent(index, "title", e.target.value)
                            }
                            placeholder="Title"
                          />
                          <Input
                            type="date"
                            value={event.date}
                            onChange={(e) =>
                              updateEvent(index, "date", e.target.value)
                            }
                            placeholder="Date"
                            min={(() => {
                              const today = new Date();
                              const minDate = new Date(
                                today.setDate(today.getDate() + 5)
                              );
                              return minDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
                            })()}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeEvent(index)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                          <span className="sr-only">Remove</span>
                        </Button>
                      </div>
                      {(errors[`upcomingEvents.${index}.title`] ||
                        errors[`upcomingEvents.${index}.date`]) && (
                        <div className="space-y-1">
                          {errors[`upcomingEvents.${index}.title`] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors[`upcomingEvents.${index}.title`]}
                            </p>
                          )}
                          {errors[`upcomingEvents.${index}.date`] && (
                            <p className="text-sm text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-4 w-4" />
                              {errors[`upcomingEvents.${index}.date`]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isFeatured"
                  checked={projectData.isFeatured}
                  onCheckedChange={(checked) =>
                    handleCheckboxChange("isFeatured", checked as boolean)
                  }
                />
                <Label htmlFor="isFeatured">Featured</Label>
                {errors.isFeatured && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {errors.isFeatured}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/admin/projects")}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2"
                >
                  {isSubmitting ? "Saving..." : "Update Project"}
                  {!isSubmitting && <Save className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}