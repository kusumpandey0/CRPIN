import { z } from "zod";

// Define the Zod schema for the media upload form
export const mediaSchema = z.object({
  event: z
    .string()
    .trim()
    .max(100, "Event name must be 100 characters or less")
    .optional(),
  caption: z
    .string()
    .trim()
    .max(1000, "Caption must be 1000 characters or less")
    .optional(),
  imageItems: z
    .array(
      z.object({
        id: z.string(),
        file: z.instanceof(File).refine(
          (file) => file.size <= 50 * 1024 * 1024,
          "Image file size must be less than 50MB"
        ),
        previewUrl: z.string(),
        type: z.literal("image"),
      })
    )
    .max(6, "You can upload at most 6 images when no video is included")
    .refine(
      (images) => images.length <= 5 || images.length === 0,
      "You can upload at most 5 images when a video is included"
    ),
  videoItems: z
    .array(
      z.object({
        id: z.string(),
        file: z
          .instanceof(File)
          .refine(
            (file) => file.size <= 50 * 1024 * 1024,
            "Video file size must be less than 50MB"
          )
          .refine(
            (file) =>
              ["video/mp4", "video/webm", "video/ogg", "video/quicktime"].includes(
                file.type
              ),
            "Unsupported video format. Please use MP4, WebM, OGG, or MOV"
          ),
        previewUrl: z.string(),
        type: z.literal("video"),
      })
    )
    .max(1, "You can upload at most 1 video"),
}).refine(
  (data) => data.imageItems.length + data.videoItems.length > 0,
  "Please upload at least one media file"
).refine(
  (data) =>
    data.videoItems.length === 0 ||
    (data.videoItems.length === 1 && data.imageItems.length <= 5),
  "You can upload at most 5 images when a video is included"
);

// TypeScript type inferred from the schema
export type MediaFormData = z.infer<typeof mediaSchema>;