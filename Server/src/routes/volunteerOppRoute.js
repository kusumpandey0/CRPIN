const express = require("express");
const {
  createVolunteerOpp,
  fetchVolunteerOpp,
  fetchVolunteerOppById,
  updateVolunteerOpp,
  fetchVolunteerAppByOppId,
  fetchOpenVolunteerOpp,
  deleteVolunteer,
} = require("../controller/volunteerOpp.controller");
const { uploadVolunteerOpp } = require("../middleware/multer");
const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const {
  validateVolunteerOppCreation,
  validateVolunteerOppUpdate,
} = require("../Validators/volunteerOppValidator");
const auth = require("../middleware/authMiddleware");
const router = express.Router();

router.post(
  "/",
  auth(),
  uploadVolunteerOpp,
  validateVolunteerOppCreation,
  createVolunteerOpp
);
router.get("/", auth(), validateFetch, fetchVolunteerOpp);
router.get("/open", fetchOpenVolunteerOpp);
router.get("/:id", validateObjectId, fetchVolunteerOppById);
router.patch(
  "/update/:id",
  auth(),
  validateObjectId,
  uploadVolunteerOpp,
  validateVolunteerOppUpdate,
  updateVolunteerOpp
);
router.get("/fetch/:id", auth(), fetchVolunteerAppByOppId);
router.delete("/:id", auth(), deleteVolunteer);

module.exports = router;
