const express = require("express");
const {
  jobApplicationCreation,
  jobApplicationsFetch,
  jobApplicationFetchById,
  jobApplicationDelete,
  jobApplicationUpdate,
} = require("../controller/jobApplication.controller");
const { uploadJobApplication } = require("../middleware/multer");
const {
  validateJobApplicationCreation,
} = require("../Validators/jobApplicationValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const auth = require("../middleware/authMiddleware");
const multerErrorHandler = require("../middleware/errorHandler");
const router = express.Router();
router.post(
  "/:id",
  uploadJobApplication,
multerErrorHandler,
  validateJobApplicationCreation,
  jobApplicationCreation
);
router.get("/", auth(), jobApplicationsFetch);
router.get("/:id", auth(), jobApplicationFetchById);
router.delete("/:id", auth(), jobApplicationDelete);
router.patch("/:id", auth(), validateObjectId, jobApplicationUpdate);
module.exports = router;
