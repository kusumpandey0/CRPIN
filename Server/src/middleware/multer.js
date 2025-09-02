const multer = require("multer");
const path = require("path");
const { ensureDir } = require("../utils/fileUtils");
const { VolunteerOpp } = require("../models/volunteerOpp.model");

// Configuration for upload fields
const uploadFieldsConfig = {
  project: {
    maxCount: 1,
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"],
    imageStoragePath: "uploads/project/image",
    maxVideos: 0,
  },
  event: {
    maxCount: 1,
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"],
    imageStoragePath: "uploads/event/image",
    maxVideos: 0,
  },
  teamMemberImage: {
    maxCount: 1, // Max 1 file
    allowedTypes: ["image/png", "image/jpeg", "image/jpg", "image/webp"], // Only images
    imageStoragePath: "uploads/teamMembers/", // Storage folder
    maxVideos: 0, // No videos allowed
  },
  media: {
    maxCount: 6, // Max 6 files
    allowedTypes: [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "video/mp4",
      "video/mpeg",
      "video/quicktime",
    ], // Images, videos, PDFs
    imageStoragePath: "uploads/media/image", // Storage folder
    videoStoragePath: "uploads/media/video", // Storage folder
    maxVideos: 1, // Max 1 video
  },

  researchproject: {
    maxCount: 1,
    allowedTypes: ["application/pdf"],
    pdfStoragePath: "uploads/researchproject/pdf",
  },

  volunteerResume: {
    maxCount: 1,
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    pdfStoragePath: "uploads/volunteerApplication/resume",
  },
  jobResume: {
    maxCount: 1,
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    pdfStoragePath: "uploads/jobApplication/resume",
  },
  jobCoverLetter: {
    maxCount: 1,
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    pdfStoragePath: "uploads/jobApplication/coverLetter",
  },
  volunteerOpp: {
    maxCount: 1,
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"],
    imageStoragePath: "uploads/volunteerOpportunity/image",
    maxVideos: 0,
  },
  publication: {
    maxCount: 1,
    allowedTypes: ["application/pdf"],
    pdfStoragePath: "uploads/publication/pdf",
  },
  partner: {
    maxCount: 1,
    allowedTypes: ["image/png", "image/jpeg", "image/jpg"],
    imageStoragePath: "uploads/partners/image",
    maxVideos: 0,
  },
};

// Dynamic storage configuration
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const fieldConfig = uploadFieldsConfig[file.fieldname];
    if (!fieldConfig) {
      return cb(new Error(`Unknown field: ${file.fieldname}`));
    }
    const uploadPath = file.mimetype.startsWith("image")
      ? fieldConfig.imageStoragePath
      : file.mimetype.startsWith("video")
      ? fieldConfig.videoStoragePath
      : fieldConfig.pdfStoragePath;
    await ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// Dynamic file filter
const fileFilter = (req, file, cb) => {
  const fieldConfig = uploadFieldsConfig[file.fieldname];
  if (!fieldConfig) {
    return cb(new Error(`Unknown field:  ${file.fieldname}`), false);
  }
  const allowedTypes = fieldConfig.allowedTypes;
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(`${file.fieldname} only accepts: ${allowedTypes.join(", ")}`),
      false
    );
  }
};

// Function to create a Multer instance for a specific field
const createUploadHandler = (fieldName) => {
  return multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
      fileSize: 100 * 1024 * 1024, // 100MB max file size
    },
  }).array(fieldName, uploadFieldsConfig[fieldName]?.maxCount); // Use .array() for multiple files
};

// For handling volunteer application for resume and cover letter
const uploadVolunteerApplication = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
  },
}).fields([{ name: "volunteerResume", maxCount: 1 }]);

// For handling job application for resume and cover letter
const uploadJobApplication = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB max file size
  },
}).fields([
  { name: "jobResume", maxCount: 1 },
  { name: "jobCoverLetter", maxCount: 1 },
]);

// Export individual upload handlers
const uploadTeamMember = createUploadHandler("teamMemberImage");
const uploadMedia = createUploadHandler("media");
const uploadResearchProject = createUploadHandler("researchproject");
const uploadEventImg = createUploadHandler("event");
const uploadProjectImg = createUploadHandler("project");
const uploadVolunteerOpp = createUploadHandler("volunteerOpp");
const uploadPublication = createUploadHandler("publication");
const uploadPartner = createUploadHandler("partner");
// Export the config and handlers
module.exports = {
  uploadTeamMember, // For teamMember field only
  uploadMedia, // For media field only,
  uploadResearchProject,
  uploadVolunteerApplication,
  uploadJobApplication, // For job application resume and cover letter
  uploadEventImg,
  uploadProjectImg,
  uploadVolunteerOpp,
  uploadPublication,
  uploadPartner,
};
