const express = require("express");

const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const { volunteerValidation } = require("../Validators/volunteerValidator");
const { uploadVolunteerApplication } = require("../middleware/multer");
const multerErrorHandler = require("../middleware/errorHandler");
const {
  createVolunteerApp,
  fetchVolunteerApp,
  fetchVolunteerAppById,
  deleteVolunteerApp,
  updateVolunteerApp,
} = require("../controller/volunteerApplication.controller");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/:id",
  uploadVolunteerApplication,
  multerErrorHandler,
  volunteerValidation,
  createVolunteerApp
);

router.get("/", auth(), validateFetch, fetchVolunteerApp);
router.get("/:id", auth(), validateObjectId, fetchVolunteerAppById);
router.delete("/:id", auth(), validateObjectId, deleteVolunteerApp);
router.patch("/:id", auth(), updateVolunteerApp);
module.exports = router;
