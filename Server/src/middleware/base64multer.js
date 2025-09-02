const fs = require("fs");
const path = require("path");
const { ensureDir } = require("../utils/fileUtils");

const uploadFieldsConfig = {
  ResearchProject: {
    maxCount: 6, // Max 6 files (corrected comment from "Max 1 file")
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"], // Only images
    imageStoragePath: "uploads/researchproject/image", // Storage folder
    maxVideos: 0, // No videos allowed
  },
  Publication: {
    maxCount: 6, // Max 6 files (corrected comment from "Max 1 file")
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"], // Only images
    imageStoragePath: "uploads/publication/image", // Storage folder
    maxVideos: 0, // No videos allowed
  },
};

function saveBase64Image(base64String, fieldName) {
  const fieldConfig = uploadFieldsConfig[fieldName];
  if (!fieldConfig) {
    throw new Error(`Unknown field: ${fieldName}`);
  }

  // Validate Base64 string
  const matches = base64String.match(/^data:image\/([a-z]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid Base64 image format");
  }

  const mimeType = `image/${matches[1]}`; // e.g., "image/png"
  const imageData = matches[2];

  // Check allowed types (mimicking Multer's fileFilter)
  if (!fieldConfig.allowedTypes.includes(mimeType)) {
    throw new Error(
      `${fieldName} only accepts: ${fieldConfig.allowedTypes.join(", ")}`
    );
  }

  // Generate filename (mimicking Multer's filename function)
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  const ext = matches[1]; // e.g., "png"
  const fileName = `${fieldName}-${uniqueSuffix}.${ext}`;
  const uploadPath = path.join(fieldConfig.imageStoragePath, fileName); // Full path with filename
  // Ensure directory exists
  ensureDir(fieldConfig.imageStoragePath);

  // Write the file (mimicking Multer's storage)
  const buffer = Buffer.from(imageData, "base64");
  fs.writeFileSync(uploadPath, buffer);

  return {
    fileName,
    filePath: uploadPath,
    url: `${fieldConfig.imageStoragePath}/${fileName}`,
  };
}

module.exports = { saveBase64Image, uploadFieldsConfig };
