"use client";

import type React from "react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mediaHooks } from "@/react-query/useMedia";

interface MediaItem {
  id: string;
  file: File;
  previewUrl: string;
  type: "image" | "video";
}

export default function AddMediaPage() {
  const router = useRouter();
  const mediaHook = mediaHooks();
  const { mutate: postMedia } = mediaHook.usePostMedia();
  const imageFileInput = useRef<HTMLInputElement | null>(null);
  const videoFileInput = useRef<HTMLInputElement | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [medias, setMedias] = useState<{
    imageItems: MediaItem[];
    videoItems: MediaItem[];
    caption: string;
    event: string;
  }>({
    imageItems: [],
    videoItems: [],
    caption: "",
    event: "",
  });

  // Track preview URLs to clean up only when necessary
  const previewUrlsRef = useRef<Set<string>>(new Set());

  // Clean up preview URLs on unmount
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      previewUrlsRef.current.clear();
    };
  }, []);

  const handleFileChange = (file: File | null, type: "image" | "video") => {
    if (!file) {
      toast.error("No file selected.");
      return;
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("File size must be less than 50MB.");
      return;
    }

    // Validate video format
    if (type === "video") {
      const validVideoTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"];
      if (!validVideoTypes.includes(file.type)) {
        toast.error("Unsupported video format. Please use MP4, WebM, OGG, or MOV.");
        return;
      }
    }

    try {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      const newItem: MediaItem = {
        id: crypto.randomUUID(),
        file,
        previewUrl,
        type,
      };

      setMedias((prev) => {
        const updatedState = {
          ...prev,
          ...(type === "image"
            ? { imageItems: [...prev.imageItems, newItem] }
            : { videoItems: [...prev.videoItems, newItem] }),
        };
        console.log("Updated medias state:", updatedState);
        return updatedState;
      });

      // Reset file input to allow re-selection
      const ref = type === "image" ? imageFileInput : videoFileInput;
      if (ref.current) {
        ref.current.value = "";
      }
    } catch (error) {
      toast.error("Failed to create preview for the file.");
      console.error("Error creating object URL:", error);
    }
  };

  const handleCaptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMedias((prev) => ({ ...prev, caption: e.target.value }));
  };


  const handleEventChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMedias((prev) => ({ ...prev, event: e.target.value }));
  };

  const removeMediaItem = (id: string, type: "image" | "video") => {
    setMedias((prev) => {
      const items = type === "image" ? prev.imageItems : prev.videoItems;
      const updatedItems = items.filter((item) => item.id !== id);
      const itemToRemove = items.find((item) => item.id === id);
      if (itemToRemove?.previewUrl) {
        URL.revokeObjectURL(itemToRemove.previewUrl);
        previewUrlsRef.current.delete(itemToRemove.previewUrl);
      }
      const updatedState = {
        ...prev,
        ...(type === "image" ? { imageItems: updatedItems } : { videoItems: updatedItems }),
      };
      console.log("After removal state:", updatedState);
      return updatedState;
    });

    // Reset video file input to ensure fresh selection
    if (type === "video" && videoFileInput.current) {
      videoFileInput.current.value = "";
    }
  };

  const canAddMedia = (newMediaType: "image" | "video") => {
    const totalCount = medias.imageItems.length + medias.videoItems.length;
    const imageCount = medias.imageItems.length;
    const videoCount = medias.videoItems.length;

    if (totalCount >= 6) return false;
    if (newMediaType === "video" && videoCount >= 1) return false;
    if (newMediaType === "image") {
      return (videoCount === 0 && imageCount < 6) || (videoCount === 1 && imageCount < 5);
    }
    return true;
  };

  const handleAddMedia = (type: "image" | "video") => {
    if (!canAddMedia(type)) {
      toast.error(
        type === "image"
          ? `Cannot add more images. Max ${medias.videoItems.length > 0 ? 5 : 6} images allowed.`
          : "Cannot add more videos. Only 1 video allowed."
      );
      return;
    }
    const ref = type === "image" ? imageFileInput : videoFileInput;
    console.log(`Opening file picker for ${type}`);
    ref.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validation
    const imageCount = medias.imageItems.length;
    const videoCount = medias.videoItems.length;
    const totalCount = imageCount + videoCount;

    if (totalCount === 0) {
      toast.error("Please upload at least one media file.");
      setIsSubmitting(false);
      return;
    }
    if (imageCount > 5 && videoCount > 0) {
      toast.error("You can upload at most 5 images when a video is included.");
      setIsSubmitting(false);
      return;
    }
    if (imageCount > 6) {
      toast.error("You can upload at most 6 images.");
      setIsSubmitting(false);
      return;
    }
    if (videoCount > 1) {
      toast.error("You can upload at most 1 video.");
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      medias.imageItems.forEach((item) => {
        formData.append("media", item.file);
        formData.append("mediaTypes", "image");
      });
      medias.videoItems.forEach((item) => {
        formData.append("media", item.file);
        formData.append("mediaTypes", "video");
      });
      if (medias.caption) formData.append("caption", medias.caption);
      if (medias.event) formData.append("event", medias.event);

      postMedia(formData, {
        onSuccess: (data: any) => {
          toast.success(data?.message || "Media uploaded successfully");
          router.push("/admin/gallery");
        },
        onError: (error: any) => {
          toast.error(error.message || "Failed to upload media");
          setIsSubmitting(false);
        },
      });

      setMedias({
        imageItems: [],
        videoItems: [],
        caption: "",
        event: "",
      });
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    } catch (error: any) {
      toast.error(error.message || "Failed to upload media");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Upload Media</h1>
        <Button
          variant="outline"
          onClick={() => router.push("/admin/gallery")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Media List
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Media Upload</CardTitle>
          <CardDescription>
            Upload up to 6 images (or 5 with 1 video) and 1 video (MP4, WebM, OGG, or MOV). Note: MOV previews may not work in all browsers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Event Section */}
            <div className="space-y-2">
              <Label htmlFor="event">Event</Label>
              <Input
                id="event"
                name="event"
                value={medias.event}
                onChange={handleEventChange}
                placeholder="Enter event name (optional)"
              />
            </div>
            {/* Caption Section */}
            <div className="space-y-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea
                id="caption"
                name="caption"
                value={medias.caption}
                onChange={handleCaptionChange}
                rows={4}
                placeholder="Describe the media (optional)"
              />
            </div>
            {/* Image Upload Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>
                  Images ({medias.imageItems.length}/{medias.videoItems.length > 0 ? 5 : 6})
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddMedia("image")}
                  disabled={!canAddMedia("image")}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Image
                </Button>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null, "image")}
                ref={imageFileInput}
                className="hidden"
              />
              {medias.imageItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {medias.imageItems.map((media) => (
                    <div key={media.id} className="relative w-[200px] h-[200px]">
                      <div className="w-full h-full border border-gray-200 rounded-md overflow-hidden flex items-center justify-center bg-gray-50">
                        <img
                          src={media.previewUrl}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => console.error("Image preview error:", e)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMediaItem(media.id, "image")}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-600 bg-red-50"
                      >
                        <Trash className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No images uploaded yet.</p>
              )}
            </div>
            {/* Video Upload Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Videos ({medias.videoItems.length}/1)</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddMedia("video")}
                  disabled={!canAddMedia("video")}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Video
                </Button>
              </div>
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null, "video")}
                ref={videoFileInput}
                className="hidden"
              />
              {medias.videoItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {medias.videoItems.map((media) => (
                    <div key={media.id} className="relative w-[200px] h-[200px]">
                      <div className="w-full h-full border border-gray-200 rounded-md overflow-hidden flex items-center justify-center bg-gray-50">
                        {media.previewUrl ? (
                          <video
                            src={media.previewUrl}
                            controls
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              console.error("Video preview error:", e);
                              toast.error("This video format may not be supported for preview in your browser.");
                            }}
                          />
                        ) : (
                          <p className="text-sm text-gray-500">Preview unavailable</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMediaItem(media.id, "video")}
                        className="absolute top-2 right-2 text-red-500 hover:text-red-600 bg-red-50"
                      >
                        <Trash className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No video uploaded yet.</p>
              )}
            </div>
            {/* Form Actions */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/gallery")}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || medias.imageItems.length + medias.videoItems.length === 0}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700"
              >
                {isSubmitting ? "Uploading..." : "Upload Media"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}