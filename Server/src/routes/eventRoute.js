const express = require("express");
const {
  eventCreation,
  eventsFetch,
  eventFetchById,
  eventStatus,
  eventUpdate,
} = require("../controller/event.controller");
const {
  validateEventCreation,
  validateEventUpdate,
} = require("../Validators/eventValidator");
const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");

const { uploadEventImg } = require("../middleware/multer");
const auth = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/", auth(), uploadEventImg,validateEventCreation, eventCreation);
router.get("/", validateFetch, eventsFetch);
router.get("/:id", validateObjectId, eventFetchById);
router.patch(
  "/update/:id",
  auth(),
  validateObjectId,
  uploadEventImg,
  // validateEventUpdate,
  eventUpdate
);
module.exports = router;
