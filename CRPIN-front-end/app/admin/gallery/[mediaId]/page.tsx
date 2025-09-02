
"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { mediaHooks } from "@/react-query/useMedia";

// 

export default function MediaListPage({ params }: { params:Promise< { mediaId: string }> }) {
  const router = useRouter();
  const { mediaId}  = React.use(params); // Get mediaId from URL
  const mediaHook = mediaHooks();
  const { data: media, isFetching } = mediaHook.useFetchMediaById(mediaId);
  const mediaFromId=media?.data;
  console.log(mediaFromId)
  const [mediaData, setMediaData] = useState<any>(); // Use single demo mediaData object
  const [mainMediaIndex, setMainMediaIndex] = useState<number>(0); // Track the current main mediaData index
useEffect(()=>{
setMediaData(mediaFromId);
},[mediaFromId])
useEffect(()=>{
console.log("media",mediaData);
},[mediaData])
  // Filter mediaData by mediaId and set event name
//   useEffect(() => {
//     if (mediaFromId) {
//       const filteredMedia = mediaFromId?.map((item: any) => item._id === mediaId);
//       setMediaData(filteredMedia || mediaFromId);
//       setEventName((filteredMedia || mediaFromId).event || "Event");
//     }
//   }, [mediaFromId, mediaId]);

  // Handlers for arrow navigation
  const handlePrevMedia = () => {
    setMainMediaIndex((prev) => (prev > 0 ? prev - 1 : mediaData?.URL.length - 1));
  };

  const handleNextMedia = () => {
    setMainMediaIndex((prev) => (prev < mediaData?.URL.length - 1 ? prev + 1 : 0));
  };

  // Handler for thumbnail click
  const handleThumbnailClick = (index: number) => {
    setMainMediaIndex(index);
  };

  if (isFetching) {
    return null;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Media for {mediaData?.event}</h1>
        <Button
          variant="outline"
          onClick={() => router.push("/admin/gallery")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Gallery
        </Button>
      </div>

      <Card className="flex-row h-[100vh] overflow-hidden rounded-xl shadow-lg">
        <CardHeader>
          <CardTitle>{mediaData?.event} </CardTitle>
          <CardDescription>{mediaData?.caption}</CardDescription>
        </CardHeader>
        <CardContent className="flex-row h-[68%]">
          {/* Main Featured Media with Arrows */}
          <div className="relative w-[100%] h-[100%] rounded-xl overflow-hidden mb-6 border-2">
            {mediaData?.mediaType[mainMediaIndex] === "video" ? (
              <video
                src={mediaData?.URL[mainMediaIndex]}
                controls
                className="w-full h-full object-cover"
              />
            ) : (
              <Image src={mediaData?.URL[mainMediaIndex]}
                alt={`${mediaData?.event} main mediaData`}
                fill
                className="object-fill"
              />
            )}
            {/* Left Arrow */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
              onClick={handlePrevMedia}
              disabled={mediaData?.URL.length <= 1}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            {/* Right Arrow */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full"
              onClick={handleNextMedia}
              disabled={mediaData?.URL.length <= 1}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
           
          </div>

          {/* Thumbnail Grid */}
          <div className="grid grid-cols-6 gap-2">
            {mediaData?.URL.map((url:any, index:any) => (
              
              <div
                key={`${mediaData?._id}-${index}`}
                className={`relative w-full h-32 rounded-lg overflow-hidden shadow-md cursor-pointer transition-all ${
                  index === mainMediaIndex ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => handleThumbnailClick(index)}
              >
                {mediaData?.mediaType[index] === "video" ? (
                  <video
                    src={url}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={url}
                    alt={`${mediaData?.event} thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                )}
                {/* Display URL below thumbnail */}
                <p className="mt-2 text-xs text-muted-foreground break-all text-center">{url}</p>
              </div>
            ))}
          </div>
          {mediaData?.URL.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-lg text-gray-600">No mediaData found for this event.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}