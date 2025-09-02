const express = require("express");

const {
  mediaCreation,
  mediasFetch,
  mediaFetchById,
  mediasDelete,
  mediaUpdate,
} = require("../controller/media.controller");
const { uploadMedia } = require("../middleware/multer");
const { mediaValidation } = require("../Validators/mediaValidator");
const { validateObjectId } = require("../Validators/objectIdValidator");
const multerErrorHandler = require("../middleware/errorHandler");
const { validateFetch } = require("../Validators/FetchValidator");
const auth = require("../middleware/authMiddleware");

const router = express.Router();
router.post(
  "/",
  auth(),
  uploadMedia,
  multerErrorHandler,
  mediaValidation,
  mediaCreation
);
router.get("/", validateFetch, mediasFetch);
router.get("/:id", validateObjectId, mediaFetchById);
router.put("/:id", auth(), uploadMedia, mediaUpdate);
router.delete("/:id", auth(), validateObjectId, mediasDelete);

module.exports = router;
