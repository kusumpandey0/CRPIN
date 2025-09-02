const Media = require("../models/media.model");
const fs = require("fs");
const logger = require("../utils/logger");
const { deleteFiles } = require("../utils/fileUtils");
const resFunction = require("../utils/responseHelper");

const mediaCreation = async (req, res) => {
  try {
    const { caption, event } = req.body;
    logger.info("[Media] Starting media creation", { caption, event });

    if (!req.files || req.files.length === 0) {
      logger.warn("[Media] No files uploaded");
      return resFunction(res, 200, "No files uploaded", []);
    }

    const newMedia = new Media({
      caption: caption || " ",
      event,
      mediaType: req.files.map((file) => {
        return file.mimetype.split("/")[0] === "image" ? "image" : "video";
      }),
      URL: req.files.map(
        (file) => `${req.protocol}://${req.get("host")}/${file.path}`
      ),
    });

    const savedMedia = await newMedia.save();
    logger.info("[Media] Media uploaded successfully", {
      mediaId: savedMedia._id,
    });
    return resFunction(res, 200, "Medias uploaded successfully", savedMedia);
  } catch (err) {
    deleteFiles(req.files);
    logger.error("[Media] Media upload failed", { error: err.message });
    return resFunction(res, 500, "Media upload failed!", [], null, err.message);
  }
};

const mediasFetch = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    logger.info("[Media] Fetching media", { page, limit });

    const totalMedias = await Media.countDocuments();
    const totalPages = Math.ceil(totalMedias / limit);
    const Medias = await Media.find()
      .skip(skip)
      .limit(limit)
      .sort({ uploadDate: 1 })
      .exec();

    if (Medias.length === 0) {
      logger.warn("[Media] No media found", { page, limit });
      return resFunction(res, 200, "No medias to show", Medias);
    }
    const pagination = {
      currentPage: page,
      totalPages,
      totalMedias,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
    logger.info("[Media] Media fetched successfully", { count: Medias.length });
    return resFunction(
      res,
      200,
      "All medias fetched successfully",
      Medias,
      pagination
    );
  } catch (err) {
    logger.error("[Media] Failed to fetch media", { error: err.message });
    return resFunction(
      res,
      500,
      "Failed to fetch media",
      [],
      null,
      err.message
    );
  }
};

const mediaFetchById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[Media] Fetching media by ID", { id });

    const mediaFromId = await Media.findById(id);
    if (!mediaFromId) {
      logger.warn("[Media] Media not found", { id });
      return resFunction(res, 200, "Media with this id doesn't exist");
    }

    logger.info("[Media] Media fetched successfully", { id });
    return resFunction(res, 200, "media fetched from media id", mediaFromId);
  } catch (error) {
    logger.error("[Media] Failed to fetch media by ID", {
      id: req.params.id,
      error: error.message,
    });
    return resFunction(res, 500, "Media couldn't be fetched from id!");
  }
};

const mediasDelete = async (req, res) => {
  const host = `${req.protocol}://${req.get("host")}/`;
  try {
    const id = req.params.id;
    logger.info("[Media] Starting media deletion", { id });

    const media = await Media.findById(id);
    if (!media) {
      logger.warn("[Media] Media not found for deletion", { id });
      return res
        .status(400)
        .json({ message: "Media with this Id doesn't exist" });
    }
    if (Array.isArray(media.URL)) {
      media.URL.forEach((url) => {
        // Extract the path from the URL (e.g., /uploads/file1.jpg)
        const path = url.split(host)[1];

        if (path) {
          // Check if the file exists
          if (fs.existsSync(path)) {
            try {
              fs.unlinkSync(path); // Delete the file
              logger.info("[Media] Deleted file", { id, path });
            } catch (err) {
              logger.error("[Media] Error deleting file", {
                id,
                path,
                error: err.message,
              });
            }
          } else {
            logger.warn("[Media] File not found for deletion", { id, path });
          }
        } else {
          logger.warn("[Media] Invalid URL format", { id, url });
        }
      });
    } else {
      logger.warn("[Media] media.URL is not an array", { id });
    }
    const deletedMedias = await Media.findByIdAndDelete(id);
    logger.info("[Media] Media deleted successfully", { id });
    return resFunction(res, 200, "Media deleted successfully!");
  } catch (error) {
    logger.error("[Media] Failed to delete media", {
      id: req.params.id,
      error: error.message,
    });
    return res.Function(res, 500, "Media couldn't be deleted!");
  }
};

// const mediaUpdate = async (req, res) => {
//   try {
//     console.log("Ree", req.body);
//     console.log("file", req.files);
//     const { existingUrls, caption, event } = req.body;
//     console.log(existingUrls);
//     const existingMedias = JSON.parse(existingUrls);
//     const mediaId = req.params.id;
//     logger.info("[Media] Starting media update", { mediaId, existingUrls });

//     let media;
//     let isDeletion = false;
//     // Handle addition of new files or updates
//     if (mediaId) {
//       logger.info("[Media] Processing media update by ID", { mediaId });

//       // Find Media document by ID if not already loaded

//       media = await Media.findById(mediaId);
//       if (!media) {
//         // Clean up uploaded files
//         if (req.files && req.files.length > 0) {
//           deleteFiles(req.files);
//         }
//         logger.warn("[Media] Media not found for update", { mediaId });
//         return resFunction(res, 200, "Media not found");
//       }
//       let urlsToKeep = [];
//       if (existingUrls) {
//         logger.info("[Media] Processing existing URLs", { existingUrls });

//         try {
//           urlsToKeep = JSON.parse(existingUrls);
//           if (!Array.isArray(urlsToKeep)) {
//             throw new Error("existingUrls must be an array");
//           }
//         } catch (err) {
//           deleteFiles(req.files);
//           logger.warn("[Media] Invalid JSON format for existingUrls", {
//             existingUrls,
//             error: err.message,
//           });
//           return res
//             .status(400)
//             .json({ error: "Invalid JSON format for existingUrls" });
//         }

//         // Validate URLs
//         const invalidUrls = urlsToKeep.filter(
//           (url) =>
//             typeof url !== "string" ||
//             !url.startsWith(`${req.protocol}://${req.get("host")}/uploads/`) ||
//             url.includes("..")
//         );
//         if (invalidUrls.length > 0) {
//           deleteFiles(req.files);
//           logger.warn("[Media] Invalid or malicious file paths", {
//             invalidUrls,
//           });
//           return res
//             .status(400)
//             .json({ error: "Invalid or malicious file paths" });
//         }

//         // Determine URLs to delete
//         const urlsToDelete = media.URL.filter(
//           (url) => !urlsToKeep.includes(url)
//         );
//         for (const url of urlsToDelete) {
//           const filePath = url.replace(
//             `${req.protocol}://${req.get("host")}/`,
//             ""
//           );
//           try {
//             if (fs.existsSync(filePath)) {
//               fs.unlinkSync(filePath);
//               logger.info("[Media] Deleted file", { mediaId, filePath });
//             } else {
//               logger.warn("[Media] File not found for deletion", {
//                 mediaId,
//                 filePath,
//               });
//             }
//           } catch (err) {
//             logger.warn("[Media] Failed to delete file", {
//               mediaId,
//               filePath,
//               error: err.message,
//             });
//           }
//         }
//       }

//       // Handle new files from req.files
//       if (req.files && req.files.length > 0) {
//         logger.info("[Media] Processing new file uploads", {
//           fileCount: req.files.length,
//         });

//         // Validate file paths
//         const invalidPaths = req.files.filter(
//           (file) =>
//             !file.path
//               .trim(`${req.protocol}://${req.get("host")}/`)
//               .startsWith("uploads/") || file.path.includes("..")
//         );
//         if (invalidPaths.length > 0) {
//           deleteFiles(req.files);
//           logger.warn("[Media] Invalid file paths detected", { invalidPaths });
//           return res.status(400).json({ error: "Invalid file paths detected" });
//         }

//         // Count current images and videos
//         const currentImages = media.mediaType.filter(
//           (type) => type === "image"
//         ).length;
//         const currentVideos = media.mediaType.filter(
//           (type) => type === "video"
//         ).length;
//         const newImages = req.files.filter((file) =>
//           file.mimetype.startsWith("image")
//         ).length;
//         const newVideos = req.files.filter((file) =>
//           file.mimetype.startsWith("video")
//         ).length;

//         // Validate limits (max 5 images, 1 video)
//         if (currentImages + newImages > 5) {
//           deleteFiles(req.files);
//           logger.warn("[Media] Maximum 5 images allowed", {
//             currentImages,
//             newImages,
//           });
//           return res.status(400).json({ error: "Maximum 5 images allowed" });
//         }
//         if (currentVideos + newVideos > 1) {
//           deleteFiles(req.files);
//           logger.warn("[Media] Only one video allowed", {
//             currentVideos,
//             newVideos,
//           });
//           return res.status(400).json({ error: "Only one video allowed" });
//         }

//         // Add new files
//         req.files.forEach((file) => {
//           media.URL.push(`${req.protocol}://${req.get("host")}/${file.path}`);
//           media.mediaType.push(
//             file.mimetype.startsWith("image") ? "image" : "video"
//           );
//           logger.info("[Media] Added new file", { mediaId, file: file.path });
//         });
//       }

//       // Update fields from req.body
//       if (caption !== undefined) {
//         media.caption = caption === "" ? null : caption;
//         logger.info("[Media] Updated caption", { mediaId, caption });
//       }
//       if (event !== undefined) {
//         media.event = event === "" ? null : event;
//         logger.info("[Media] Updated event", { mediaId, event });
//       }

//       // Save if modified
//       if (req.files || caption !== undefined || event !== undefined) {
//         await media.save();
//         logger.info("[Media] Media document saved", { mediaId });
//       }
//     } else if (!isDeletion) {
//       // Clean up uploaded files if no mediaId or existingUrls
//       if (req.files && req.files.length > 0) {
//         deleteFiles(req.files);
//       }
//       logger.warn("[Media] URL or mediaId required");
//       return res.status(400).json({ error: "URL or mediaId required" });
//     }

//     logger.info("[Media] Media update completed", { mediaId, isDeletion });
//     return res.status(200).json({
//       message:
//         isDeletion && !mediaId
//           ? "File deleted successfully"
//           : "Media updated successfully",
//       updatedMedia: {
//         _id: media._id,
//         mediaType: media.mediaType,
//         URL: media.URL,
//         caption: media.caption,
//         event: media.event,
//       },
//     });
//   } catch (error) {
//     deleteFiles(req.files);
//     logger.error("[Media] Failed to update media", {
//       mediaId: req.params.id,
//       error: error.message,
//     });
//     return res
//       .status(500)
//       .json({ error: "Server error", details: error.message });
//   }
// };
const mediaUpdate = async (req, res) => {
  try {
    const { caption, event, existingUrls } = req.body;
    const mediaId = req.params.id;

    logger.info("[Media] Starting media update", { mediaId });

    if (!mediaId) {
      deleteFiles(req.files);
      logger.warn("[Media] Media ID required");
      return resFunction(res, 400, "Media ID required");
    }

    const media = await Media.findById(mediaId);
    if (!media) {
      deleteFiles(req.files);
      logger.warn("[Media] Media not found for update", { mediaId });
      return resFunction(res, 200, "No Media to show");
    }

    // Parse existingUrls as an array of URLs to keep
    let urlsToKeep = [];
    if (existingUrls) {
      logger.info("[Media] Processing existing URLs", { existingUrls });

      try {
        urlsToKeep = JSON.parse(existingUrls);
        if (!Array.isArray(urlsToKeep)) {
          throw new Error("existingUrls must be an array");
        }
      } catch (err) {
        deleteFiles(req.files);
        logger.warn("[Media] Invalid JSON format for existingUrls", {
          existingUrls,
          error: err.message,
        });
        return resFunction(res, 400, "Invalid JSON format for existingUrls");
      }

      // Validate URLs
      const invalidUrls = urlsToKeep.filter(
        (url) =>
          typeof url !== "string" ||
          !url.startsWith(`${req.protocol}://${req.get("host")}/uploads/`) ||
          url.includes("..")
      );
      if (invalidUrls.length > 0) {
        deleteFiles(req.files);
        logger.warn("[Media] Invalid or malicious file paths", { invalidUrls });
        return resFunction(res, 400, "Invalid or malicious file paths");
      }

      // Determine URLs to delete and their indices
      const urlsToKeepSet = new Set(urlsToKeep);
      const urlsToDelete = media.URL.filter((url) => !urlsToKeepSet.has(url));
      const indicesToDelete = media.URL.map((url, index) =>
        !urlsToKeepSet.has(url) ? index : -1
      )
        .filter((index) => index !== -1)
        .sort((a, b) => b - a); // Sort in descending order to avoid index shifting

      // Delete files and corresponding mediaType entries
      for (const index of indicesToDelete) {
        const url = media.URL[index];
        const filePath = url.replace(
          `${req.protocol}://${req.get("host")}/`,
          ""
        );
        try {
          if (filePath.includes("..") || !filePath.startsWith("uploads/")) {
            logger.warn("[Media] Skipping deletion due to invalid file path", {
              mediaId,
              filePath,
            });
            continue;
          }
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            logger.info("[Media] Deleted file", { mediaId, filePath });
            // Remove the URL and corresponding mediaType
            media.URL.splice(index, 1);
            media.mediaType.splice(index, 1);
          } else {
            logger.warn("[Media] File not found for deletion", {
              mediaId,
              filePath,
            });
          }
        } catch (err) {
          logger.warn("[Media] Failed to delete file", {
            mediaId,
            filePath,
            error: err.message,
          });
        }
      }
    }

    // Handle new files from req.files
    if (req.files && req.files.length > 0) {
      logger.info("[Media] Processing new file uploads", {
        fileCount: req.files.length,
      });

      // Validate file paths
      const invalidPaths = req.files.filter(
        (file) => !file.path.startsWith("uploads/") || file.path.includes("..")
      );
      if (invalidPaths.length > 0) {
        deleteFiles(req.files);
        logger.warn("[Media] Invalid or malicious file path", { invalidPaths });
        return resFunction(res, 400, "Invalid or malicious file paths");
      }

      // Count current media after deletions
      const remainingImages = media.URL.filter(
        (url, index) =>
          urlsToKeep.includes(url) && media.mediaType[index] === "image"
      ).length;
      const remainingVideos = media.URL.filter(
        (url, index) =>
          urlsToKeep.includes(url) && media.mediaType[index] === "video"
      ).length;
      const newImages = req.files.filter((file) =>
        file.mimetype.startsWith("image")
      ).length;
      const newVideos = req.files.filter((file) =>
        file.mimetype.startsWith("video")
      ).length;

      if (remainingImages + newImages > 5) {
        deleteFiles(req.files);
        logger.warn("[Media] Maximum 5 images allowed", {
          remainingImages,
          newImages,
        });
        return resFunction(res, 400, "Maximum 5 images allowed");
      }
      if (remainingVideos + newVideos > 1) {
        deleteFiles(req.files);
        logger.warn("[Media] Only one video allowed", {
          remainingVideos,
          newVideos,
        });
        return resFuntion(res, 400, "Only one video allowed");
      }

      req.files.forEach((file) => {
        const fileUrl = `${req.protocol}://${req.get("host")}/${file.path}`;
        media.URL.push(fileUrl);
        media.mediaType.push(
          file.mimetype.startsWith("image") ? "image" : "video"
        );
        logger.info("[Media] Added new file", { mediaId, file: file.path });
      });
    }

    // Update fields from req.body
    if (caption !== undefined) {
      media.caption = caption === "" ? null : caption;
      logger.info("[Media] Updated caption", { mediaId, caption });
    }
    if (event !== undefined) {
      media.event = event === "" ? null : event;
      logger.info("[Media] Updated event", { mediaId, event });
    }

    await media.save();
    logger.info("[Media] Media document saved", { mediaId });
    const updatedMedia = {
      _id: media._id,
      mediaType: media.mediaType,
      URL: media.URL,
      caption: media.caption,
      event: media.event,
    };
    return resFunction(res, 200, "Media updated successfully", updatedMedia);
  } catch (error) {
    deleteFiles(req.files);
    logger.error("[Media] Failed to update media", {
      mediaId: req.params.id,
      error: error.message,
    });
    return resFunction(
      res,
      500,
      "Failed to update media",
      [],
      [],
      error.message
    );
  }
};

module.exports = {
  mediaCreation,
  mediasFetch,
  mediaFetchById,
  mediasDelete,
  mediaUpdate,
};
