const { WebsiteSetting } = require("../models/websiteSetting.model");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");

const websiteSettingCreation = async (req, res) => {
  try {
    const {
      siteName:name,
      siteDescription:description,
      contactPhone:contactNumber,
      address,
      contactEmail:email,
      socialSettings:socialMedia,
      privacyPolicy,
      termsAndConditions,
    } = req.body;

    logger.info("[Website Setting] Starting website setting creation", {
      name,
      email,
    });

    console.log("etaxa",name,
      description,
      contactNumber,
      address,
      email,
      socialMedia,
      privacyPolicy,
      termsAndConditions,)
    const newWebsiteSetting = new WebsiteSetting({
      name,
      description,
      contactNumber,
      address,
      email,
      socialMedia,
      privacyPolicy,
      termsAndConditions,
    });

    

    await newWebsiteSetting.save();
    logger.info("[Website Setting] Website setting created successfully", {
      settingId: newWebsiteSetting._id,
    });
    resFunction(res, 201, "Website setting registered successfully!", newWebsiteSetting, null, "Website setting registered successfully!");
    
  } catch (error) {
    console.log(error);
    logger.error("[Website Setting] Website setting creation failed", {
      error: error.message,
    });
    resFunction(res, 500, "Website setting couldn't be created", null, null, error.message);
    
  }
};

const websiteSettingFetch = async (req, res) => {
  try {
    logger.info("[Website Setting] Fetching website settings");

    const websiteSetting = await WebsiteSetting.find();
    if (!websiteSetting || websiteSetting.length === 0) {
      logger.warn("[Website Setting] No website settings found");
      return res.status(400).json({ message: "No settings to show" });
    }

    logger.info("[Website Setting] Website settings fetched successfully", {
      count: websiteSetting.length,
    });
    resFunction(res, 200, "Website settings fetched successfully", websiteSetting);
  
  } catch (error) {
    logger.error("[Website Setting] Failed to fetch website settings", {
      error: error.message,
    });
    resFunction(res, 500, "Website settings couldn't be fetched successfully", null, null, error.message);
  }
};

const websiteSettingUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const newWebsiteSetting = req.body;

    logger.info("[Website Setting] Starting website setting update", { id });

    const updatedWebsiteSetting = await WebsiteSetting.findByIdAndUpdate(
      id,
      { $set: newWebsiteSetting },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedWebsiteSetting) {
      logger.warn("[Website Setting] Website setting not found for update", {
        id,
      });
      return resFunction(res, 404, "Website setting not found", null, null, "Website setting not found");
     
    }

    logger.info("[Website Setting] Website setting updated successfully", {
      id,
    });
    resFunction(res, 200, "Website setting updated successfully", updatedWebsiteSetting, null, "Website setting updated successfully");
   
  } catch (error) {
    logger.error("[Website Setting] Failed to update website setting", {
      id,
      error: error.message,
    });
    resFunction(res, 500, "Website setting couldn't be updated", null, null, error.message);

  }
};

module.exports = {
  websiteSettingCreation,
  websiteSettingUpdate,
  websiteSettingFetch,
};
