"use client";

import React, { useEffect } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import { useEventHooks } from "@/react-query/useEvent";
import toast from "react-hot-toast";
import { ErrorDisplay } from "@/components/ui/ErrorDisplay";
import { DateRange } from "react-day-picker";
import ModernCalendar from "@/components/ui/calendar";

// Helper function to format date in local timezone as YYYY-MM-DD
const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// ImageUploader component
function ImageUploader({ onImageChange, currentImage }: { onImageChange: (image: File | string | null) => void; currentImage: File | string | null }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Update preview URL when currentImage changes
  useEffect(() => {
    if (currentImage instanceof File) {
      const url = URL.createObjectURL(currentImage);
      setPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (typeof currentImage === 'string') {
      setPreviewUrl(currentImage);
    } else {
      setPreviewUrl(null);
    }
  }, [currentImage]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onImageChange(file); // Update parent state with new file or null
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    onImageChange(null); // Explicitly set to null to remove image
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="image">Event Image</Label>
      <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gray-200 p-6 hover:border-blue-500 transition-colors">
        {previewUrl ? (
          <div className="relative">
            <Image
              src={previewUrl}
              alt="Event Image Preview"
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
              <span className="sr-only">Remove Image</span>
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-foreground">
              Drag and drop or click to upload a new image
            </p>
          </div>
        )}
        <Input
          id="image"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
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

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = React.use(params);

  // Query to fetch event by ID
  const { data: event, isFetching, isError, error, refetch } = useEventHooks().useFetchEventById(id);

  // Query to update event by ID
  const { mutate: updateEvent, isPending } = useEventHooks().useUpdateEventById();

  // Define disabled dates (today to next 5 days, May 27 to May 31, 2025)
  const today = new Date();
  const disabledDates = Array.from({ length: 5 }, (_, i) => {
    const date = new Date();
    date.setDate(today.getDate() + i);
    return date;
  });

  const [formData, setFormData] = useState({
    title: "",
    date: "",
    endDate: "",
    time: "",
    location: "",
    description: "",
    longDescription: "",
    image: null as File | string | null,
    category: "",
    status: "",
    organizers: "",
    capacity: "",
    price: "Free",
    sponsors: "",
    contact: "events@crpin.org",
    website: "",
  });

  // State for selected date range
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(undefined);

  // State for default month to display in calendar
  const [defaultMonth, setDefaultMonth] = useState<Date | undefined>(undefined);

  const [tags, setTags] = useState<{ name: string }[]>([]);
  const [newTag, setNewTag] = useState("");

  const [speakers, setSpeakers] = useState<{ name: string; role: string; organization: string; bio: string }[]>([]);
  const [newSpeaker, setNewSpeaker] = useState({ name: "", role: "", organization: "", bio: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (image: File | string | null) => {
    setFormData((prev) => ({ ...prev, image }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle date range selection
  const handleDateRangeSelect = (range: DateRange | undefined) => {
    setSelectedRange(range);
    setFormData((prev) => ({
      ...prev,
      date: range?.from ? formatLocalDate(range.from) : "",
      endDate: range?.to ? formatLocalDate(range.to) : "",
    }));
    // Update defaultMonth to the new start date's month
    if (range?.from) {
      setDefaultMonth(new Date(range.from.getFullYear(), range.from.getMonth(), 1));
    }
  };

  // Tags handlers
  const addTag = () => {
    if (newTag.trim() !== "") {
      setTags((prev) => [...prev, { name: newTag.trim() }]);
      setNewTag("");
    }
  };

  const removeTag = (index: number) => {
    setTags((prev) => prev.filter((_, i) => i !== index));
  };

  // Speakers handlers
  const addSpeaker = () => {
    if (newSpeaker.name.trim() !== "" && newSpeaker.role.trim() !== "") {
      setSpeakers((prev) => [...prev, { ...newSpeaker }]);
      setNewSpeaker({ name: "", role: "", organization: "", bio: "" });
    }
  };

  const removeSpeaker = (index: number) => {
    setSpeakers((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (event?.data) {
      const startDate = event.data.eventDate?.start ? new Date(event.data.eventDate.start) : undefined;
      const endDate = event.data.eventDate?.end ? new Date(event.data.eventDate.end) : undefined;

      setFormData({
        title: event.data.title || "",
        date: startDate ? formatLocalDate(startDate) : "",
        endDate: endDate ? formatLocalDate(endDate) : "",
        time: event.data.duration || "",
        location: event.data.eventLocation || "",
        description: event.data.shortDescription || "",
        longDescription: event.data.longDescription || "",
        image: event.data.imageUrl || null,
        category: event.data.categories[0]?.name || "",
        status: event.data.status || "",
        organizers: event.data.organizer || "",
        capacity: event.data.capacity || "",
        price: event.data.price || "Free",
        sponsors: event.data.sponsors || "",
        contact: event.data.contact || "events@crpin.org",
        website: event.data.website || "",
      });

      setTags(
        Array.isArray(event.data.tags) && event.data.tags.length
          ? event.data.tags.map((t: { id: string; name: string }) => ({ name: t.name || "" }))
          : []
      );

      setSpeakers(
        Array.isArray(event.data.speakers) && event.data.speakers.length
          ? event.data.speakers.map((s: any) => ({
              name: s.name || "",
              role: s.role || "",
              organization: s.organization || "",
              bio: s.bio || "",
            }))
          : []
      );

      // Set selectedRange and defaultMonth for ModernCalendar
      setSelectedRange({
        from: startDate,
        to: endDate,
      });
      if (startDate) {
        setDefaultMonth(new Date(startDate.getFullYear(), startDate.getMonth(), 1));
      }
    }
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(formData, tags, speakers);

    const formDataToSend = new FormData();

    formDataToSend.append("title", formData.title);
    formDataToSend.append("startDate", formData.date);
    formDataToSend.append("endDate", formData.endDate);
    formDataToSend.append("duration", formData.time);
    formDataToSend.append("eventLocation", formData.location);
    formDataToSend.append("shortDescription", formData.description);
    formDataToSend.append("longDescription", formData.longDescription);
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
    if (formData.image instanceof File) {
      formDataToSend.append("event", formData.image);
    } else if (typeof formData.image === 'string') {
      formDataToSend.append("imageUrl", formData.image);
    }

    updateEvent(
      { id, data: formDataToSend },
      {
        onSuccess: (data) => {
          router.push("/admin/events");
          toast.success(data.message);
        },
        onError: (error) => {
          toast.error(error.message);
        },
      }
    );
  };

  if (isFetching) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading event data...</p>
        </div>
      </div>
    );
  }
  if (isError && error) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <ErrorDisplay message={error.message} onRetry={refetch} />
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Event</h1>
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
                <CardDescription>Update basic information about your event.</CardDescription>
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
                      <SelectTrigger className="rounded-full">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conference">Conference</SelectItem>
                        <SelectItem value="corkshop">Workshop</SelectItem>
                        <SelectItem value="seminar">Seminar</SelectItem>
                        <SelectItem value="forum">Forum</SelectItem>
                        <SelectItem value="symposium">Symposium</SelectItem>
                        <SelectItem value="webinar">Webinar</SelectItem>
                      </SelectContent>
                    </Select>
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">
                      Status <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      key={formData.status}
                      value={formData.status}
                      onValueChange={(value) => handleSelectChange("status", value)}
                    >
                      <SelectTrigger className="rounded-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="cancelled">Cancel</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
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
                          fromDate={new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000)} // Start from June 2, 2025
                          defaultMonth={defaultMonth}
                        />
                        {formData.date && (
                          <p className="text-sm text-muted-foreground">
                            Selected: {formData.date} {formData.endDate ? `to ${formData.endDate}` : ""}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2 flex-1">
                        <ImageUploader onImageChange={handleImageChange} currentImage={formData.image} />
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
                    <p className="text-sm text-muted-foreground">
                      Use double line breaks to create paragraphs. This description will be displayed on the event
                      detail page.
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
                    <p className="text-sm text-muted-foreground">
                      Enter sponsor names separated by commas (e.g., WHO, Gates Foundation, UNICEF)
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="mb-4 text-lg font-medium">Tags</h3>
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                        >
                          {tag.name}
                          <button
                            type="button"
                            onClick={() => removeTag(index)}
                            className="ml-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <Card className="border-dashed">
                      <CardContent className="pt-6">
                        <div className="space-y-2">
                          <Label htmlFor="newTag">Tag</Label>
                          <Input
                            id="newTag"
                            value={newTag}
                            onChange={(e) => setNewTag(e.target.value)}
                            placeholder="Add a tag (e.g., tech, conference)"
                            className="rounded-full"
                          />
                        </div>
                        <Button
                          type="button"
                          onClick={addTag}
                          variant="outline"
                          className="mt-4 rounded-full"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Tag
                        </Button>
                      </CardContent>
                    </Card>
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
                  {speakers.map((speaker, index) => (
                    <div key={index} className="flex items-center gap-2 rounded-lg border p-3">
                      <div className="flex-1 space-y-1">
                        <div className="font-medium">{speaker.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {speaker.role}, {speaker.organization}
                        </div>
                        <div className="text-sm text-muted-foreground">{speaker.bio}</div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSpeaker(index)}
                        className="h-8 w-8 rounded-full text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}

                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="newSpeakerName">Name</Label>
                          <Input
                            id="newSpeakerName"
                            value={newSpeaker.name}
                            onChange={(e) => setNewSpeaker({ ...newSpeaker, name: e.target.value })}
                            placeholder="Full name"
                            className="rounded-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newSpeakerRole">Role</Label>
                          <Input
                            id="newSpeakerRole"
                            value={newSpeaker.role}
                            onChange={(e) => setNewSpeaker({ ...newSpeaker, role: e.target.value })}
                            placeholder="e.g., Keynote Speaker"
                            className="rounded-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="newSpeakerOrganization">Organization</Label>
                          <Input
                            id="newSpeakerOrganization"
                            value={newSpeaker.organization}
                            onChange={(e) => setNewSpeaker({ ...newSpeaker, organization: e.target.value })}
                            placeholder="Company or organization"
                            className="rounded-full"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor="newSpeakerBio">Bio</Label>
                          <Textarea
                            id="newSpeakerBio"
                            value={newSpeaker.bio}
                            onChange={(e) => setNewSpeaker({ ...newSpeaker, bio: e.target.value })}
                            placeholder="Short biography"
                            className="rounded-xl"
                          />
                        </div>
                      </div>
                      <Button
                        type="button"
                        onClick={addSpeaker}
                        variant="outline"
                        className="mt-4 rounded-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Speaker
                      </Button>
                    </CardContent>
                  </Card>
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