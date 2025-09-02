const express = require("express");
const {
  fetchJobById,
  updateJob,
  fetchAllJobs,
  createJob,
  fetchOpenJobs,
  fetchJobApplicationByJobId,
  deleteJob,
} = require("../controller/job.controller");
const {
  validateJobUpdate,
  validateJobCreation,
} = require("../Validators/jobValidator");
const auth = require("../middleware/authMiddleware");
const router = express.Router();
router.post("/", auth(), validateJobCreation, createJob);
router.get("/",auth(), fetchAllJobs);
router.get("/open", fetchOpenJobs);
router.get("/:id", fetchJobById);
router.patch("/:id", auth(), validateJobUpdate, updateJob);
router.get("/jobapplications/:id", fetchJobApplicationByJobId);
router.delete("/:id", auth(), deleteJob);
module.exports = router;
