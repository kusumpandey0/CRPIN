const express = require("express");
const {
  validatePublicationCreation,
  validatePublicationUpdate,
} = require("../Validators/publicationValidator");
const {
  createPublication,
  fetchPublication,
  fetchPublicationById,
  updatePublication,
  deletePublication,
} = require("../controller/publication.controller");
const { uploadPublication } = require("../middleware/multer");
const { validateFetch } = require("../Validators/FetchValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/",
  auth(),
  validatePublicationCreation,
  createPublication
);
router.get("/",  fetchPublication);
router.get("/:id",  fetchPublicationById);
router.delete("/:id", auth(),  deletePublication);
router.patch(
  "/:id",
  auth(),
  validateObjectId,
  uploadPublication,
  
  validatePublicationCreation,
  updatePublication
);
module.exports = router;
