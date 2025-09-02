const { Partner } = require("../models/partners.model");
const { deleteFiles } = require("../utils/fileUtils");
const logger = require("../utils/logger");
const fs = require("fs");
const resFunction = require("../utils/responseHelper");
const partnerCreate = async (req, res) => {
  try {
    console.log("body", req.body);
    const data = req.body;
    logger.info("[Partner] Starting partner creation", {
      organization: data.organizationName,
    });
    const partnerCount = await Partner.countDocuments();
    const partnerData = {
      ...data,
      logoURL: `${req.protocol}://${req.get("host")}/${req.files[0]?.path}`,
      order: partnerCount + 1, // Set order
    };
    const newPartner = new Partner(partnerData);
    console.log(newPartner);
    await newPartner.save();
    logger.info("[Partner] Partner created successfully", {
      partnerId: newPartner._id,
    });
    resFunction(res, 201, "partner registered successfully!", newPartner);
  } catch (err) {
    deleteFiles(req.files);
    logger.error("[Partner] Partner creation failed", { error: err.message });
    resFunction(
      res,
      500,
      "partner registration failed!",
      [],
      null,
      err.message
    );
  }
};
const partnerFetch = async (req, res) => {
  try {
    const partners = await Partner.find().sort({ order: 1 });
    if (!partners || partners.length === 0) {
      logger.warn("[Partner] No partners found");
      return resFunction(res, 200, "No partners to show");
    }

    logger.info("[Partner] Partners fetched successfully", {
      count: partners.length,
    });
    resFunction(res, 200, "Partners fetched successfully", partners);
  } catch (error) {
    console.log(error);
    logger.error("[Partner] Failed to fetch Partners", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Partners couldn't be fetched!",
      [],
      null,
      error.message
    );
  }
};

const partnerFetchById = async (req, res) => {
  try {
    const id = req.params.id;
    const PartnerFromId = await Partner.findById(id);
    if (!PartnerFromId) {
      logger.warn("[Partner] Partner not found", { PartnerId: id });
      return resFunction(res, 404, "Partner with this id doesn't exist");
    }
    logger.info("[Partner] Partner fetched successfully", {
      PartnerId: PartnerFromId._id,
    });
    return resFunction(
      res,
      200,
      "Partner fetched from Partner id",
      PartnerFromId
    );
  } catch {
    logger.error("[Partner] Failed to update Partner by id", {
      error: error.message,
    });
    resFunction(res, 500, "Partners couldn't be fetched from id!");
  }
};
const partnerUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    const PartnerData = req.body;

    const existingPartner = await Partner.findById(id);
    if (!existingPartner) {
      deleteFiles(req.files);
      logger.warn("[Partner] Partner not found", { PartnerId: id });
      return resFunction(res, 400, "Partner with this id doesn't exist");
    }
    if (req.files?.[0]?.path) {
      if (
        existingPartner.logoURL &&
        fs.existsSync(
          existingPartner.logoURL.split(
            `${req.protocol}://${req.get("host")}/`
          )[1]
        )
      ) {
        fs.unlinkSync(
          existingPartner.logoURL.split(
            `${req.protocol}://${req.get("host")}/`
          )[1]
        );
        logger.info("[Partner] Deleted old logoURL", {
          PartnerId: id,
          logoURL: existingPartner.logoURL,
        });
      }
      PartnerData.logoURL = `${req.protocol}://${req.get("host")}/${
        req.files[0].path
      }`;
      logger.info("[Partner] Updated logoURL", {
        PartnerId: id,
        newlogoURL: req.files[0].path,
      });
    }

    // Update the Partner
    const updatedPartner = await Partner.findByIdAndUpdate(
      id,
      { $set: PartnerData },
      {
        new: true,
        runValidators: true,
      }
    );

    logger.info("[Partner] Partner updated successfully", { PartnerId: id });
    return resFunction(
      res,
      200,
      "Partner updated successfully",
      updatedPartner
    );
  } catch (error) {
    logger.error("[Partner] Failed to update Partner by id", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Partners couldn't be updated from id!",
      [],
      null,
      error.message
    );
  }
};
const partnerDelete = async (req, res) => {
  console.log("reqq", req.params.id);
  try {
    const id = req.params.id;
    logger.info("[Partner] Attempting to delete contact message", {
      messageId: id,
    });
    const existingPartner = await Partner.findById(id);
    if (!existingPartner) {
      deleteFiles(req.files);
      logger.warn("[Partner] Partner not found", { PartnerId: id });
      return res
        .status(404)
        .json({ message: "Partner with this id doesn't exist" });
    }
    if (
      existingPartner.logoURL &&
      fs.existsSync(
        existingPartner.logoURL.split(
          `${req.protocol}://${req.get("host")}/`
        )[1]
      )
    ) {
      fs.unlinkSync(
        existingPartner.logoURL.split(
          `${req.protocol}://${req.get("host")}/`
        )[1]
      );
      logger.info("[Partner] Deleted logo", {
        PartnerId: id,
        logoURL: existingPartner.logoURL,
      });
    }
    const partner = await Partner.findByIdAndDelete(id);
    await Partner.updateMany(
      { order: { $gt: existingPartner.order } },
      { $inc: { order: -1 } }
    );
    logger.info("[Partner] Partner deleted successfully", {
      messageId: id,
    });
    resFunction(res, 200, "Partner deleted successfully!", partner);
  } catch (err) {
    logger.error("[Partner] Failed to delete contact message", {
      messageId: req.params.id,
      error: err.message,
    });
    resFunction(
      res,
      500,
      "Error occurred while deleting contact message",
      [],
      null,
      err.message
    );
  }
};
const partnerOrderUpdate = async (req, res) => {
  try {
    const { partnerId, newOrder } = req.body;

    if (!partnerId || newOrder === undefined) {
      return resFunction(res, 400, "Partner ID and new order are required");
    }

    // Find the partner to be updated
    const partner = await Partner.findById(partnerId);
    if (!partner) {
      return resFunction(res, 404, "Partner not found");
    }

    const oldOrder = partner.order;

    // Update orders to maintain sequential integrity
    if (newOrder < oldOrder) {
      // Moving up: increment orders of partners between newOrder and oldOrder
      await Partner.updateMany(
        {
          order: { $gte: newOrder, $lt: oldOrder },
        },
        { $inc: { order: 1 } }
      );
    } else if (newOrder > oldOrder) {
      // Moving down: decrement orders of partners between oldOrder and newOrder
      await Partner.updateMany(
        {
          order: { $gt: oldOrder, $lte: newOrder },
        },
        { $inc: { order: -1 } }
      );
    }

    // Update the partner's order
    partner.order = newOrder;
    await partner.save();

    logger.info("[Partner] Partner order updated successfully", {
      partnerId,
      oldOrder,
      newOrder,
    });

    // Fetch all partners to return the updated list
    const updatedPartners = await Partner.find().sort({ order: 1 });

    resFunction(
      res,
      200,
      "Partner order updated successfully",
      updatedPartners
    );
  } catch (error) {
    logger.error("[Partner] Failed to update partner order", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Failed to update partner order",
      [],
      null,
      error.message
    );
  }
};
module.exports = {
  partnerCreate,
  partnerFetch,
  partnerFetchById,
  partnerUpdate,
  partnerDelete,
  partnerOrderUpdate,
};
