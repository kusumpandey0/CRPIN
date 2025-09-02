"use client";

import { useEffect, useRef, useState } from "react";
import { Edit, Plus, Search, Trash2, Eye, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mediaHooks } from "@/react-query/useMedia";
import toast from "react-hot-toast";
import { CardSkeleton } from "@/components/ui/CardSkeleton";
interface MediaItem {
  url: string;
  previewUrl: string;
  file?: File;
  isExisting: boolean;
}
export default function GalleryManagementPage() {
   const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const mediaHook = mediaHooks();
  const { data: medias, isFetching: isFetchingAllMedia } =
    mediaHook.useFetchMedia(page,limit);
  const { mutate: deleteMedia } = mediaHook.usedeleteMediaById();
  const {mutate:updateMedia}=mediaHook.useUpdateMedia()
  const imageFileInput = useRef<HTMLInputElement | null>(null);
  const videoFileInput = useRef<HTMLInputElement | null>(null);
  const initialGalleryItems = medias?.data;
  const [galleryItems, setGalleryItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [editMedia, setEditMedia] = useState({
    imageItems: [], // { url: string, previewUrl: string, file?: File }
    videoItems: [], // { url: string, previewUrl: string, file?: File }
    caption: "",
    event: "",
  });


  useEffect(() => {
    setGalleryItems(initialGalleryItems || []);
  }, [isFetchingAllMedia, initialGalleryItems]);

  useEffect(() => {
    if (currentItem) {
      setEditMedia({
        imageItems: (currentItem.URL || [])
          .map((url: string, i: number) =>
            currentItem.mediaType?.[i] === "image" ? { url, previewUrl: url } : null
          )
          .filter(Boolean),
        videoItems: (currentItem.URL || [])
          .map((url: string, i: number) =>
            currentItem.mediaType?.[i] === "video" ? { url, previewUrl: url } : null
          )
          .filter(Boolean),
        caption: currentItem.caption || "",
        event: currentItem.event || "",
      });
    }
  }, [currentItem]);

  const filteredItems = galleryItems?.filter((item: any) => {
    const matchesSearch =
      item?.event?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item?.caption?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const canAddMedia = (newMediaType: "image" | "video") => {
    const totalCount = editMedia.imageItems.length + editMedia.videoItems.length;
    const imageCount = editMedia.imageItems.length;
    const videoCount = editMedia.videoItems.length;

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
          ? `Cannot add more images. Max ${editMedia.videoItems.length > 0 ? 5 : 6} images allowed.`
          : "Cannot add more videos. Only 1 video allowed."
      );
      return;
    }
    const ref = type === "image" ? imageFileInput : videoFileInput;
    ref.current?.click();
  };

  const handleFileChange = (file: File | null, type: "image" | "video") => {
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    const newItem = { url: previewUrl, previewUrl, file };

    setEditMedia((prev) => ({
      ...prev,
      [type === "image" ? "imageItems" : "videoItems"]: [
        ...prev[type === "image" ? "imageItems" : "videoItems"],
        newItem,
      ],
    }));

    // Reset the file input
    if (type === "image" && imageFileInput.current) {
      imageFileInput.current.value = "";
    } else if (type === "video" && videoFileInput.current) {
      videoFileInput.current.value = "";
    }
  };


  const removeMediaItem = (previewUrl: string, type: "image" | "video") => {
    setEditMedia((prev) => {
      const items = type === "image" ? prev.imageItems : prev.videoItems;
      const updatedItems = items.filter((item: any) => item.previewUrl !== previewUrl);

      // Clean up the preview URL
      

      return {
        ...prev,
        [type === "image" ? "imageItems" : "videoItems"]: updatedItems,
      };
    });
  };

  const handleCaptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditMedia((prev) => ({ ...prev, caption: e.target.value }));
  };

  const handleEventChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditMedia((prev) => ({ ...prev, event: e.target.value }));
  };

   const handleNextPage=()=>{
    if (medias?.pagination.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePrevious=()=>{
    if (medias?.pagination.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }



const handleEditItem = async () => {
  console.log("editMedia:", editMedia);
  const formData = new FormData();

  formData.append("caption", editMedia.caption);
  formData.append("event", editMedia.event);

  const existingImageUrls = editMedia.imageItems
    .filter((item: MediaItem) => !item.url.startsWith("blob:"))
    .map((item: MediaItem) => item.url);
  console.log("img:", existingImageUrls);

  const existingVideoUrls = editMedia.videoItems
    .filter((item: MediaItem) => !item.url.startsWith("blob:"))
    .map((item: MediaItem) => item.url);
  console.log("video:", existingVideoUrls);

  const existingUrls = [...existingImageUrls, ...existingVideoUrls];
  console.log("existing:", existingUrls);

  // Append existingUrls as a single JSON string
  formData.append("existingUrls", JSON.stringify(existingUrls));

  editMedia.imageItems.forEach((item: MediaItem) => {
    if (!item.isExisting && item.file) {
      formData.append("media", item.file);
    }
  });
  editMedia.videoItems.forEach((item: MediaItem) => {
    if (!item.isExisting && item.file) {
      formData.append("media", item.file);
    }
  });


  updateMedia(
    { id: currentItem._id,formData },
    {
      onSuccess: (response: any) => {
        toast.success(response?.message || "Media updated successfully");
        setIsEditDialogOpen(false);
        editMedia.imageItems.forEach((item: MediaItem) => {
          if (!item.isExisting && item.previewUrl) {
            URL.revokeObjectURL(item.previewUrl);
          }
        });
        editMedia.videoItems.forEach((item: MediaItem) => {
          if (!item.isExisting && item.previewUrl) {
            URL.revokeObjectURL(item.previewUrl);
          }
        });
      },
      onError: (error: any) => {
        toast.error(error?.message || "Failed to update media");
      },
    }
  );
};

  const handleDeleteItem = (id: string) => {
    deleteMedia(id, {
      onSuccess: (data: any) => {
        toast.success(data?.message);
        setIsDeleteDialogOpen(false);
      },
    });
  };
  

  

  return (
    <div className="space-y-6 p-6">
      <div inert={isEditDialogOpen || isDeleteDialogOpen ? true : undefined}>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Gallery Management</h1>
          <Button className="flex items-center gap-2" asChild>
            <Link href="/admin/gallery/add">
              <Plus className="h-4 w-4" />
              Add Gallery Item
            </Link>
          </Button>
        </div>

        <Card className="mt-4">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Gallery Items</CardTitle>
                <CardDescription>Manage your gallery content.</CardDescription>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search gallery..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
         <CardContent >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 ">
               {isFetchingAllMedia?(Array(3).fill(null).map((_,i)=><CardSkeleton  key={i}/>)):filteredItems.length!==0 ? (
              filteredItems?.map((item: any) => 
                <Card key={item?._id} className="overflow-hidden">
                  <div className="aspect-video relative">
                    <Image
                      src={item?.URL[0] || "/fallback-image.jpg"}
                      alt={item?.event || "Gallery item"}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {item?.createdAt?.split("T")[0] || "N/A"}
                      </span>
                    </div>
                    <h3 className="mb-1 text-lg font-semibold">
                      {item?.event || "Untitled Event"}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {item?.caption || "No caption"}
                    </p>
                    <div className="mt-4 flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        asChild
                      >
                        <Link href={`/admin/gallery/${item._id}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View Media</span>
                        </Link>
                      </Button>
                      
                      <Dialog
                        open={isEditDialogOpen && currentItem?._id === item?._id}
                        onOpenChange={setIsEditDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => setCurrentItem(item)}
                          >
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-[90vh] max-w-[60vw] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Media Update</DialogTitle>
                            <DialogDescription>
                              Update gallery item information.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div className="space-y-2">
                              <Label htmlFor="event">Event</Label>
                              <Input
                                id="event"
                                name="event"
                                value={editMedia.event}
                                onChange={handleEventChange}
                                placeholder="Enter event name (optional)"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="caption">Caption</Label>
                              <Textarea
                                id="caption"
                                name="caption"
                                value={editMedia.caption}
                                onChange={handleCaptionChange}
                                rows={4}
                                placeholder="Describe the media (optional)"
                              />
                            </div>
                            {/* Combined Image Display */}
                            <div className="space-y-4 flex-row">
                              <div className="flex justify-between">
                              <Label>Images</Label>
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
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleFileChange(e.target.files ? e.target.files[0] : null, "image")
                                }
                                ref={imageFileInput}
                                className="hidden"
                              />
                              </div>
                              <div>
                              {editMedia.imageItems.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                  {editMedia.imageItems.map((item: any, index: number) => (
                                     <div key={index} className="relative w-[200px] h-[200px]">
                      <div className="w-full h-full border border-gray-200 rounded-md overflow-hidden flex items-center justify-center bg-gray-50">
                                    <img
                                      key={`${item.previewUrl}-${index}`}
                                      src={item.previewUrl}
                                      alt={`Image part ${index + 1}`}
                                      className="absolute top-0 left-0 w-full h-full object-cover"
                                      onError={(e) => {
                                        console.error(`Image preview error for ${item.previewUrl}:`, e);
                                        e.currentTarget.src = "/fallback-image.jpg";
                                      }}
                                    />
                                    </div>
                                      <Button type="button" variant="ghost"size="icon" onClick={() => removeMediaItem(item.previewUrl, "image")} className="absolute top-2 right-2 text-red-500 hover:text-red-600 bg-red-50" >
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
                              </div>
                            </div>
                            {/* Video Display */}
                            <div className="space-y-2 flex-row ">
                              <div className="flex justify-between">
                              <Label>Videos</Label>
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
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                                onChange={(e) =>
                                  handleFileChange(e.target.files ? e.target.files[0] : null, "video")
                                }
                                ref={videoFileInput}
                                className="hidden"
                              />
                              </div>
                              <div>
                              {editMedia.videoItems.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                  {editMedia.videoItems.map((item: any, index: number) => (
                                    <div key={`${item.previewUrl}-${index}`} className="relative w-[200px] h-[200px]">
                                      <div className="w-full h-full border border-gray-200 rounded-md overflow-hidden flex items-center justify-center bg-gray-50">
                                        <video
                                          src={item.previewUrl}
                                          controls
                                          className="w-full h-full object-contain"
                                          onError={(e) => {
                                            console.error("Video preview error:", e);
                                            toast.error(
                                              "This video format may not be supported for preview in your browser."
                                            );
                                          }}
                                        />
                                      </div>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeMediaItem(item.previewUrl, "video")}
                                        className="absolute top-2 right-2 text-red-500 hover:text-red-600 bg-red-50"
                                      >
                                        <Trash className="h-4 w-4" />
                                        <span className="sr-only">Remove</span>
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-gray-500">No videos uploaded yet.</p>
                              )}</div>
                            </div>
                      
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => setIsEditDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button onClick={handleEditItem}>
                              Save Changes
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Dialog
                        open={isDeleteDialogOpen && currentItem?._id === item?._id}
                        onOpenChange={setIsDeleteDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                            onClick={() => setCurrentItem(item)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete Gallery Item</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this gallery item?
                              This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          {currentItem && (
                            <div className="py-4">
                              <p>
                                You are about to delete{" "}
                                <strong>{currentItem.event}</strong>.
                              </p>
                            </div>
                          )}
                          <DialogFooter>
                            <Button
                              variant="outline"
                              onClick={() => setIsDeleteDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleDeleteItem(currentItem._id)}
                            >
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>)):(<div className="py-12 text-center col-span-6">
                <p className="text-lg text-gray-600">
                  No gallery items found matching your search criteria.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setSearchTerm("")}
                >
                  Clear Filters
                </Button>
              </div>
            )}
             
           </div>
            </CardContent>
            {medias?.pagination?.totalPages?
            (  <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
           Showing {page} of {medias?.pagination?.totalPages} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled={!medias?.pagination?.hasPrevious} onClick={handlePrevious}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!medias?.pagination?.hasNext} onClick={handleNextPage}>
                Next
              </Button>
            </div>
          </div>
        </CardFooter>):(<CardFooter></CardFooter>)}
        </Card>
      </div>
    </div>
  );
}