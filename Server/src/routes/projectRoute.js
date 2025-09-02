const express = require("express");
const {
  createProject,
  fetchProject,
  fetchProjectById,
  updateProject,
  fetchFeaturedProject,
  deleteProjectById,
} = require("../controller/project.controller");
const {
  validateProjectCreate,
  validateProjectUpdate,
} = require("../Validators/projectValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const { validateFetch } = require("../Validators/FetchValidator");
const { uploadProjectImg } = require("../middleware/multer");
const auth = require("../middleware/authMiddleware");
const router = express.Router();

router.post(
  "/",
  auth(),
  uploadProjectImg,
  validateProjectCreate,
  createProject
);
router.get("/", fetchProject);
router.get("/featured", fetchFeaturedProject);
router.get("/:id", fetchProjectById);
router.patch(
  "/:id",
  auth(),
  uploadProjectImg,
  validateProjectUpdate,
  updateProject
);
router.delete("/:id", deleteProjectById);

module.exports = router;
