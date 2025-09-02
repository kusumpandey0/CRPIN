const express = require("express");

const {
  createResearchProject,
  fetchResearchProject,
  fetchResearchProjectById,
  updateResearchProject,
} = require("../controller/researchProject.controller");
const {
  validateResearchProjectCreation,
  validateResearchProjectUpdate,
} = require("../Validators/researchProjectValidator");
const auth = require("../middleware/authMiddleware");
const { uploadResearchProject } = require("../middleware/multer");
const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const router = express.Router();

router.post(
  "/",
  auth(),
  uploadResearchProject,
  validateResearchProjectCreation,
  createResearchProject
);
router.get("/", validateFetch, fetchResearchProject);
router.get("/:id", validateObjectId, fetchResearchProjectById);
router.put(
  "/update/:id",
  auth(),
  uploadResearchProject,

  validateResearchProjectUpdate,
  updateResearchProject
);
module.exports = router;
