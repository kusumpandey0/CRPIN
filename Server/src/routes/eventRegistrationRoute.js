const express = require("express");
const {
  createEventRegistration,
  fetchEventRegistration,
  fetchEventRegistrationById,
  updateEventRegistrationStatus,
  deleteEventRegistration,
} = require("../controller/eventRegistration.controller");
const {
  validateEventRegistration,
} = require("../Validators/eventRegistrationValidator");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/:id", validateEventRegistration, createEventRegistration);
router.get("/", auth(), fetchEventRegistration);
router.get("/:id", auth(), fetchEventRegistrationById);
router.patch('/:id', auth(),updateEventRegistrationStatus);
router.delete("/:id", auth(), deleteEventRegistration);

module.exports = router;
