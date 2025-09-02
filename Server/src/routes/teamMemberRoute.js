const express = require("express");
const {
  createTeamMember,
  fetchTeamMembers,
  fetchSingleTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require("../controller/teamMember.controller");
const multerErrorHandler = require("../middleware/errorHandler");
const {
  teamMemberCreateValidator,
  teamMemberUpdateValidator,
} = require("../Validators/teamMemberValidator");
const { uploadTeamMember } = require("../middleware/multer");
const { validateObjectId } = require("../Validators/objectIdValidator");
const { validateFetch } = require("../Validators/FetchValidator");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  auth(),
  uploadTeamMember,
  multerErrorHandler,
  // teamMemberCreateValidator,
  createTeamMember
);
router.get("/", validateFetch, fetchTeamMembers);
router.get("/:id", validateObjectId, fetchSingleTeamMember);
router.delete("/:id", auth(), validateObjectId, deleteTeamMember);
router.patch(
  "/:id",
  auth(),
  uploadTeamMember,
  multerErrorHandler,
  validateObjectId,
  updateTeamMember
);

module.exports = router;
