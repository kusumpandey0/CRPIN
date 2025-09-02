
"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mediaHooks } from "@/react-query/useMedia";
import { CardSkeleton } from "@/components/ui/CardSkeleton";

// Update the hero section gradient
const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5";

export default function GalleryPage() {
   const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const mediaHook = mediaHooks();
  const { data: medias, isFetching } = mediaHook.useFetchMedia(page,limit);
  const mediaData = medias?.data;
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedImage, setSelectedImage] = useState<null | {
    _id: string;
    event: string;
    caption: string;
    URL: string[];
    mediaType: string[];
    createdAt: string;
  }>(null);
  const [mainMediaIndex, setMainMediaIndex] = useState<number>(0); // Track the current media index in lightbox

  // Filter media based on search term
  const filteredMediaData = mediaData?.filter((media: any) => {
    const matchesSearch =
      media.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      media.caption.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Transform the selected media's URLs into individual items for the lightbox
  const getMediaItemsForId = () => {
    if (!selectedImage) return [];
    return selectedImage.URL.map((url: string, index: number) => ({
      _id: selectedImage._id,
      event: selectedImage.event,
      caption: selectedImage.caption,
      URL: url,
      mediaType: selectedImage.mediaType[index],
      createdAt: selectedImage.createdAt,
    }));
  };

  const mediaItemsForId = getMediaItemsForId();

  // Handlers for arrow navigation in lightbox
  const handlePrevMedia = () => {
    const newIndex = mainMediaIndex > 0 ? mainMediaIndex - 1 : mediaItemsForId.length - 1;
    setMainMediaIndex(newIndex);
  };

  const handleNextMedia = () => {
    const newIndex = mainMediaIndex < mediaItemsForId.length - 1 ? mainMediaIndex + 1 : 0;
    setMainMediaIndex(newIndex);
  };

  // Handler for thumbnail click in lightbox
  const handleThumbnailClick = (index: number) => {
    setMainMediaIndex(index);
  };
const handleNextPage=()=>{
    if (medias?.pagination.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePreviousPage=()=>{
    if (medias?.pagination.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }


  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={`${heroGradient} py-16 md:py-24`}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Gallery</h1>
            <p className="mt-6 text-lg text-gray-600">
              Explore photos and videos from our events, projects, and team activities
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mb-8 grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search gallery..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 ">

            {isFetching?(Array(8).fill(null).map((_,i)=><CardSkeleton key={i}/>)):filteredMediaData?.length > 0 ? (
              filteredMediaData.map((media: any) => (
                <div
                  key={media._id}
                  className="group h-[40vh] relative aspect-square cursor-pointer overflow-hidden rounded-lg"
                  onClick={() => {
                    setSelectedImage(media);
                    setMainMediaIndex(0); // Reset to first media item of this ID
                  }}
                >
                  <Image
                    src={media.URL[0] || "/placeholder.svg"}
                    alt={media.event}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <h3 className="text-lg font-bold">{media.event}</h3>
                    <p className="text-sm text-gray-200">{media.createdAt.split("T")[0]}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center">
                <p className="text-lg text-gray-600">No images found matching your search criteria.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
{medias?.pagination?.totalPages?(<section className=" py-16 m-4 md:py-24 flex justify-end">{/* Pagination Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!medias?.pagination?.hasPrevious || isFetching}
              onClick={handlePreviousPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Previous
            </Button>
            <div className="flex justify-end items-center gap-2">
              {Array.from(
                { length: medias?.pagination?.totalPages || 1 },
                (_, i) => i + 1
              ).map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setPage(pageNum);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={
                    page === pageNum
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : "border-teal-600 text-teal-600 hover:bg-teal-50"
                  }
                >
                  {pageNum}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={!medias?.pagination?.hasNext || isFetching}
              onClick={handleNextPage}
              className="border-teal-600 text-teal-600 hover:bg-teal-50"
            >
              Next
            </Button>
          </div></section>):(<></>)}
      {/* Image Lightbox with Slider and Thumbnails */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 h-[100vh] w-[100vw]">
          <div className="relative max-h-[100%] w-[50%] overflow-hidden rounded-lg bg-white">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70"
              onClick={() => setSelectedImage(null)}
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Button>
{/* Media Info */}
            <div className="p-4">
              <h3 className="text-xl font-bold">{selectedImage.event}</h3>
              <p className="text-sm text-gray-500">{selectedImage.createdAt.split("T")[0]}</p>
              <p className="mt-2 text-gray-700">{selectedImage.caption}</p>
            </div>
            {/* Main Media Area */}
            <div className="relative w-full h-[40vh]">
              {mediaItemsForId[mainMediaIndex].mediaType === "video" ? (
                <video
                  src={mediaItemsForId[mainMediaIndex].URL}
                  controls
                  className="w-full h-full object-contain"
                  onError={(e) => console.error("Video load error:", e)}
                />
              ) : (
                <Image
                  src={mediaItemsForId[mainMediaIndex].URL || "/placeholder.svg"}
                  alt={selectedImage.event}
                  fill
                  className="object-contain"
                  onError={(e) => console.error("Image load error:", e)}
                />
              )}
              {/* Left Arrow */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
                onClick={handlePrevMedia}
                disabled={mediaItemsForId.length <= 1}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              {/* Right Arrow */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
                onClick={handleNextMedia}
                disabled={mediaItemsForId.length <= 1}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>

            {/* Thumbnails */}
            <div className="p-4 border-t h-[18vh]">
              <div className="grid grid-cols-6 gap-2  w-full h-[100%] ">
                {mediaItemsForId.map((media: any, index: number) => (
                  <div
                    key={`${media._id}-${index}`}
                    className={`relative rounded-lg overflow-hidden cursor-pointer transition-all ${
                      index === mainMediaIndex ? "ring-2 ring-blue-500" : ""
                    }`}
                    onClick={() => handleThumbnailClick(index)}
                  >
                    {media.mediaType === "video" ? (
                      <video
                        src={media.URL}
                        className="w-full h-full object-cover"
                        onError={(e) => console.error("Thumbnail video error:", e)}
                      />
                    ) : (
                      <Image
                        src={media.URL || "/placeholder.svg"}
                        alt={media.event}
                        fill
                        className="object-cover"
                        onError={(e) => console.error("Thumbnail image error:", e)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}