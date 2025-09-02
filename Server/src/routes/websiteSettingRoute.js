const express = require("express");
const {
  websiteSettingCreation,
  websiteSettingUpdate,
  websiteSettingFetch,
} = require("../controller/websiteSetting.controller");
const {
  validateWebsiteSettingCreation,
  validateWebsiteSettingUpdate,
} = require("../Validators/websiteSettingValidator");
const auth = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/",auth(), websiteSettingCreation);
router.get("/", websiteSettingFetch);
router.patch("/:id",auth(), validateWebsiteSettingUpdate, websiteSettingUpdate);
module.exports = router;
