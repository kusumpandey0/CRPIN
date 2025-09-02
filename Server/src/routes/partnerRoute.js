const express = require("express");
const { uploadPartner } = require("../middleware/multer");
const {
  partnerCreate,
  partnerFetch,
  partnerFetchById,
  partnerUpdate,
  partnerDelete,
  partnerOrderUpdate,
} = require("../controller/partner.controller");
const router = express.Router();
router.post("/", uploadPartner, partnerCreate);
router.get("/", partnerFetch);
router.get("/:id", partnerFetchById);
router.patch("/:id", uploadPartner, partnerUpdate);
router.delete("/:id", partnerDelete);
router.put("/order", partnerOrderUpdate);
module.exports = router;
