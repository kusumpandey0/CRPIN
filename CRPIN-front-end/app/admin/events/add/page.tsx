"use client";

import type React from "react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription,CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import { useEventHooks } from "@/react-query/useEvent";
import toast from "react-hot-toast";
import { DateRange } from "react-day-picker";
import ModernCalendar from "@/components/ui/calendar";
import addEventSchema, { EventFormData } from "@/validator/eventValidator";
import { z } from "zod";

// Helper function to format date in local timezone as YYYY-MM-DD
const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// ImageUploader component
function ImageUploader({ onImageChange, currentImage }: { onImageChange: (file: File | null) => void; currentImage: File | null }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      onImageChange(file);
    } else {
      setPreviewUrl(null);
      onImageChange(null);
    }
  };

  const handleRemoveImage = () => {
 if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setPreviewUrl(null);
    onImageChange(null);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="image">Event Image</Label>
      <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gray-300 p-6 hover:border-blue-500 transition-colors">
        {previewUrl || currentImage ? (
          <div className="relative">
            <Image
              src={previewUrl || (currentImage ? URL.createObjectURL(currentImage) : "")}
              alt="Image Preview"
              width={200}
              height={200}
              className="rounded-lg object-cover"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 rounded-full"
              onClick={handleRemoveImage}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-600">
              Drag and drop or click to upload an image
            </p>
          </div>
        )}
        <Input
          id="image"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          ref={fileInputRef}
        />
        <label
          htmlFor="image"
          className="cursor-pointer rounded-full bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Select Image
        </label>
      </div>
      <p className="text-sm text-muted-foreground">
        Recommended: 1200x800 pixels, max 5MB
      </p>
    </div>
  );
}

export default function AddEventPage() {
  const router = useRouter();
  const { mutate: postEvent, isPending } = useEventHooks().useCreateEvent();
  // Updated error state to store field-specific errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Define disabled dates (today and next 4 days, total 5 days: May 27–31, 2025)
  const today = new Date();
  const disabledDates = Array.from({ length: 5 }, (_, i) => {
    const date = new Date();
    date.setDate(today.getDate() + i);
    return date;
  });

  // State for form data, including date range
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    endDate: "",
    time: "",
    location: "",
    description: "",
    longDescription: "",
    image: null as File | null,
    category: "conference" as "conference" | "workshop" | "seminar" | "forum" | "symposium" | "webinar",
    status: "pending" as "pending" | "published",
    organizers: "",
    capacity: "",
    price: "Free",
    sponsors: "",
    contact: "events@crpin.org",
    website: "",
  });

  // State for selected date range
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(undefined);

  const [speakers, setSpeakers] = useState([{ id: 1, name: "", role: "", organization: "", bio: "" }]);
  const [tags, setTags] = useState([{ id: 1, name: "" }]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for the field when user starts typing
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleImageChange = (file: File | null) => {
    setFormData((prev) => ({ ...prev, image: file }));
    setErrors((prev) => ({ ...prev, image: "" }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Handle date range selection
  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setSelectedRange(range);
    setFormData((prev) => ({
      ...prev,
      date: range?.from ? formatLocalDate(range.from) : "",
      endDate: range?.to ? formatLocalDate(range.to) : "",
    }));
    setErrors((prev) => ({ ...prev, date: "", endDate: "" }));
  };

  // Speakers handlers
  const addSpeaker = () => {
    setSpeakers([
      ...speakers,
      {
        id: speakers.length + 1,
        name: "",
        role: "",
        organization: "",
        bio: "",
      },
    ]);
  };

  const removeSpeaker = (id: number) => {
    if (speakers.length > 1) {
      setSpeakers(speakers.filter((speaker) => speaker.id !== id));
      // Clear errors for removed speaker
      setErrors((prev) => {
        const newErrors = { ...prev };
        Object.keys(prev).forEach((key) => {
          if (key.startsWith(`speakers[${id - 1}]`)) {
            delete newErrors[key];
          }
        });
        return newErrors;
      });
    }
  };

  const handleSpeakerChange = (id: number, field: string, value: string) => {
    setSpeakers(speakers.map((speaker) => (speaker.id === id ? { ...speaker, [field]: value } : speaker)));
    // Clear error for the specific speaker field
    setErrors((prev) => ({ ...prev, [`speakers[${id - 1}].${field}`]: "" }));
  };

  // Tags handlers
  const addTag = () => {
    setTags([...tags, { id: tags.length + 1, name: "" }]);
  };

  const removeTag = (id: number) => {
    if (tags.length > 1) {
      setTags(tags.filter((tag) => tag.id !== id));
      // Clear errors for removed tag
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[`tags[${id - 1}].name`];
        return newErrors;
      });
    }
  };
  const handleTagChange = (id: number, value: string) => {
    setTags(tags.map((tag) => (tag.id === id ? { ...tag, name: value } : tag)));
    setErrors((prev) => ({ ...prev, [`tags[${id - 1}].name`]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Prepare data for validation
    const dataToValidate: EventFormData = { formData, speakers, tags };

    // Validate with Zod schema
    try {
      addEventSchema.parse(dataToValidate);
      setErrors({}); // Clear errors on successful validation
    } catch (error) {
      if (error instanceof z.ZodError) {
        // Map Zod errors to field-specific error messages
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join(".");
          fieldErrors[path] = err.message;
        });
        setErrors(fieldErrors);
        toast.error("Please correct the form errors before submitting.");
        return;
      }
      toast.error("An unexpected error occurred during validation");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("title", formData.title);
    formDataToSend.append("startDate", formData.date);
    formDataToSend.append("endDate", formData.endDate);
    formDataToSend.append("duration", formData.time);
    formDataToSend.append("eventLocation", formData.location);
    formDataToSend.append("shortDescription", formData.description);
    formDataToSend.append("longDescription", formData.longDescription);
    if (formData.image) {
      formDataToSend.append("event", formData.image);
    }
    formDataToSend.append("category", formData.category);
    formDataToSend.append("status", formData.status);
    formDataToSend.append("organizer", formData.organizers);
    formDataToSend.append("capacity", formData.capacity);
    formDataToSend.append("price", formData.price);
    formDataToSend.append("sponsors", formData.sponsors);
    formDataToSend.append("contact", formData.contact);
    formDataToSend.append("website", formData.website);
    formDataToSend.append("speakers", JSON.stringify(speakers));
    formDataToSend.append("tags", JSON.stringify(tags));

    postEvent(formDataToSend, {
      onSuccess: (data) => {
        toast.success(data.message);
        router.push("/admin/events");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Add Event</h1>
        <Button
          variant="outline"
          onClick={() => router.push("/admin/events")}
          className="flex items-center gap-2 rounded-full"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Information</TabsTrigger>
            <TabsTrigger value="details">Event Details</TabsTrigger>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="speakers">Speakers</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Event Information</CardTitle>
                <CardDescription>Add basic information about your event.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      Event Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      className="rounded-full"
                    />
                    {errors["formData.title"] && (
                      <p className="text-sm text-red-500">{errors["formData.title"]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.category} onValueChange={(value) => handleSelectChange("category", value)}>
                      <SelectTrigger className="rounded-full">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conference">Conference</SelectItem>
                        <SelectItem value="workshop">Workshop</SelectItem>
                        <SelectItem value="seminar">Seminar</SelectItem>
                        <SelectItem value="forum">Forum</SelectItem>
                        <SelectItem value="symposium">Symposium</SelectItem>
                        <SelectItem value="webinar">Webinar</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors["formData.category"] && (
                      <p className="text-sm text-red-500">{errors["formData.category"]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      placeholder="e.g., 9:00 AM - 5:00 PM"
                      className="rounded-full"
                    />
                    {errors["formData.time"] && (
                      <p className="text-sm text-red-500">{errors["formData.time"]}</p>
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
                      className="rounded-full"
                    />
                    {errors["formData.location"] && (
                      <p className="text-sm text-red-500">{errors["formData.location"]}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">
                      Status <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
                      <SelectTrigger className="rounded-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="published">Publish</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors["formData.status"] && (
                      <p className="text-sm text-red-500">{errors["formData.status"]}</p>
                    )}
                  </div>

                  <div className="col-span-1 md:col-span-2">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="space-y-2 flex-1">
                        <Label>
                          Date Range <span className="text-red-500">*</span>
                        </Label>
                        <ModernCalendar
                          selectedRange={selectedRange}
                          onSelect={handleDateRangeSelect}
                          disabledDates={disabledDates}
                          fromDate={new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000)}
                        />
                        {formData.date && (
                          <p className="text-sm text-muted-foreground">
                            Selected: {formData.date} {formData.endDate ? `to ${formData.endDate}` : ""}
                          </p>
                        )}
                        {errors["formData.date"] && (
                          <p className="text-sm text-red-500">{errors["formData.date"]}</p>
                        )}
                        {errors["formData.endDate"] && (
                          <p className="text-sm text-red-500">{errors["formData.endDate"]}</p>
                        )}
                      </div>
                      <div className="space-y-2 flex-1">
                        <ImageUploader
                          onImageChange={handleImageChange}
                          currentImage={formData.image}
                        />
                        {errors["formData.image"] && (
                          <p className="text-sm text-red-500">{errors["formData.image"]}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="description">
            <Card>
              <CardHeader>
                <CardTitle>Event Description</CardTitle>
                <CardDescription>Provide detailed information about your event.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="description">
                      Short Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={3}
                      required
                      placeholder="A brief summary of the event (displayed in event listings)"
                      className="rounded-xl"
                    />
                    {errors["formData.description"] && (
                      <p className="text-sm text-red-500">{errors["formData.description"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longDescription">
                      Full Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="longDescription"
                      name="longDescription"
                      value={formData.longDescription}
                      onChange={handleChange}
                      rows={8}
                      required
                      placeholder="Detailed description of the event (displayed on the event detail page)"
                      className="rounded-xl"
                    />
                    {errors["formData.longDescription"] && (
                      <p className="text-sm text-red-500">{errors["formData.longDescription"]}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Use double line breaks to create paragraphs. This description will be displayed on the event detail page.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Event Details</CardTitle>
                <CardDescription>Add additional details about your event.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Capacity</Label>
                    <Input
                      id="capacity"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleChange}
                      placeholder="e.g., 100 attendees"
                      className="rounded-full"
                    />
                    {errors["formData.capacity"] && (
                      <p className="text-sm text-red-500">{errors["formData.capacity"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Price</Label>
                    <Input
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="e.g., Free, $10, $25-50"
                      className="rounded-full"
                    />
                    {errors["formData.price"] && (
                      <p className="text-sm text-red-500">{errors["formData.price"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="organizers">Organizer</Label>
                    <Input
                      id="organizers"
                      name="organizers"
                      value={formData.organizers}
                      onChange={handleChange}
                      placeholder="Name of organizing individual or group"
                      className="rounded-full"
                    />
                    {errors["formData.organizers"] && (
                      <p className="text-sm text-red-500">{errors["formData.organizers"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact Email</Label>
                    <Input
                      id="contact"
                      name="contact"
                      type="email"
                      value={formData.contact}
                      onChange={handleChange}
                      placeholder="Contact email for inquiries"
                      className="rounded-full"
                    />
                    {errors["formData.contact"] && (
                      <p className="text-sm text-red-500">{errors["formData.contact"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      placeholder="https://example.com"
                      className="rounded-full"
                    />
                    {errors["formData.website"] && (
                      <p className="text-sm text-red-500">{errors["formData.website"]}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sponsors">Sponsors</Label>
                    <Input
                      id="sponsors"
                      name="sponsors"
                      value={formData.sponsors}
                      onChange={handleChange}
                      placeholder="Comma-separated list of sponsors"
                      className="rounded-full"
                    />
                    {errors["formData.sponsors"] && (
                      <p className="text-sm text-red-500">{errors["formData.sponsors"]}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Enter sponsor names separated by commas (e.g., WHO, Gates Foundation, UNICEF)
                    </p>
                  </div>
                </div>
                <div className="mt-6">
                  <Label>Tags</Label>
                  <p className="text-sm text-muted-foreground mb-2">Add keywords to help users find your event</p>
                  <div className="mt-2 space-y-4">
                    {tags.map((tag) => (
                      <div key={tag.id} className="flex items-center gap-2">
                        <Input
                          value={tag.name}
                          onChange={(e) => handleTagChange(tag.id, e.target.value)}
                          placeholder="Enter tag"
                          className="flex-1 rounded-full"
                        />
                        {errors[`tags.${tag.id - 1}.name`] && (
                          <p className="text-sm text-red-500">{errors[`tags.${tag.id - 1}.name`]}</p>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeTag(tag.id)}
                          disabled={tags.length === 1}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addTag}
                      className="flex items-center gap-2 rounded-full"
                    >
                      <Plus className="h-4 w-4" />
                      Add Tag
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="speakers">
            <Card>
              <CardHeader>
                <CardTitle>Event Speakers</CardTitle>
                <CardDescription>Add speakers for your event.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {speakers.map((speaker) => (
                    <div key={speaker.id} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Speaker {speaker.id}</h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSpeaker(speaker.id)}
                          disabled={speakers.length === 1}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor={`speaker-name-${speaker.id}`}>Name</Label>
                          <Input
                            id={`speaker-name-${speaker.id}`}
                            value={speaker.name}
                            onChange={(e) => handleSpeakerChange(speaker.id, "name", e.target.value)}
                            placeholder="Full name"
                            className="rounded-full"
                          />
                          {errors[`speakers.${speaker.id - 1}.name`] && (
                            <p className="text-sm text-red-500">{errors[`speakers.${speaker.id - 1}.name`]}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`speaker-role-${speaker.id}`}>Role</Label>
                          <Input
                            id={`speaker-role-${speaker.id}`}
                            value={speaker.role}
                            onChange={(e) => handleSpeakerChange(speaker.id, "role", e.target.value)}
                            placeholder="e.g., Keynote Speaker, Panelist"
                            className="rounded-full"
                          />
                          {errors[`speakers.${speaker.id - 1}.role`] && (
                            <p className="text-sm text-red-500">{errors[`speakers.${speaker.id - 1}.role`]}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`speaker-organization-${speaker.id}`}>Organization</Label>
                          <Input
                            id={`speaker-organization-${speaker.id}`}
                            value={speaker.organization}
                            onChange={(e) => handleSpeakerChange(speaker.id, "organization", e.target.value)}
                            placeholder="Company or organization"
                            className="rounded-full"
                          />
                          {errors[`speakers.${speaker.id - 1}.organization`] && (
                            <p className="text-sm text-red-500">{errors[`speakers.${speaker.id - 1}.organization`]}</p>
                          )}
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <Label htmlFor={`speaker-bio-${speaker.id}`}>Bio</Label>
                        <Textarea
                          id={`speaker-bio-${speaker.id}`}
                          value={speaker.bio}
                          onChange={(e) => handleSpeakerChange(speaker.id, "bio", e.target.value)}
                          placeholder="Short biography"
                          className="rounded-xl"
                        />
                        {errors[`speakers.${speaker.id - 1}.bio`] && (
                          <p className="text-sm text-red-500">{errors[`speakers.${speaker.id - 1}.bio`]}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addSpeaker}
                    className="flex items-center gap-2 rounded-full"
                  >
                    <Plus className="h-4 w-4" />
                    Add Speaker
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/events")}
            disabled={isPending}
            className="rounded-full"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700"
          >
            {isPending ? "Saving..." : "Save Event"}
            {!isPending && <Save className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  );
}