const express = require("express");
const {
  contactMessageCreation,
  contactMessagesFetch,
  contactMessageFetchById,
  contactMessageDeleteById,
  contactMessageDelete,
  contactMessageResolved,
  contactMessageUpdate,
} = require("../controller/contact.controller");
const {
  contactMessageCreationValidation,
} = require("../Validators/contactMessageValidator");
const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const auth = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/", contactMessageCreationValidation, contactMessageCreation);
router.get("/", auth(), contactMessagesFetch);
router.get("/:id", auth(), validateObjectId, contactMessageFetchById);
router.delete("/selected", auth(), contactMessageDelete);
router.delete("/:id", auth(), validateObjectId, contactMessageDeleteById);
router.patch("/resolve", auth(), contactMessageResolved);
router.patch("/:id", auth(), validateObjectId, contactMessageUpdate);

module.exports = router;
