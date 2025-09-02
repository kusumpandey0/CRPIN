const ContactMessage = require("../models/contactMessage.model");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");

/**
 * Handles contact message creation by taking in the required fields
 * and saving the contact message to the database.
 *
 * @param {Object} req - The request object containing the contact message
 *     data in the body.
 * @param {Object} res - The response object used to send back the
 *     appropriate HTTP response.
 * @returns {Promise<void>}
 */
const contactMessageCreation = async (req, res) => {
  try {
    const data = req.body;
    logger.info("[ContactMessage] Starting contact message creation", {
      email: data.email,
    });

    const newContactMessage = new ContactMessage(data);
    await newContactMessage.save();

    logger.info("[ContactMessage] Contact message created successfully", {
      messageId: newContactMessage._id,
    });
    res.status(201).json({
      message: "Contact Message sent successfully!",
      contactMessage: newContactMessage,
    });
  } catch (err) {
    logger.error("[ContactMessage] Failed to create contact message", {
      email: req.body.email,
      error: err.message,
    });
    res.status(500).json({
      message: "Error occurred while sending contact message!",
      error: err.message,
    });
  }
};

/**
 * Handles fetching contact messages from the database. The contact messages
 * are fetched in paginated manner with a default limit of 10 and sorted by
 * submittedAt date in ascending order.
 *
 * @param {Object} req - The request object containing page and limit query
 *     parameters.
 * @param {Object} res - The response object used to send back the
 *     appropriate HTTP response.
 * @returns {Promise<void>}
 */
const contactMessagesFetch = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status || "all";

    logger.info("[ContactMessage] Fetching contact messages", { page, limit });
    const query = status !== "all" ? { status } : {};

    const totalContactMessages = await ContactMessage.countDocuments(query);

    const totalPages = Math.ceil(totalContactMessages / limit);
    const contactMessages = await ContactMessage.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();

    if (!contactMessages || contactMessages.length === 0) {
      logger.warn("[ContactMessage] No contact messages found", {
        page,
        limit,
      });
      return resFunction(res, 200, "No contact messages found", []);
    }
    const statusCounts = {
      Pending: await ContactMessage.countDocuments({ status: "pending" }),
      New: await ContactMessage.countDocuments({ status: "new" }),
      Resolved: await ContactMessage.countDocuments({ status: "resolved" }),
    };

    logger.info("[ContactMessage] Contact messages fetched successfully", {
      count: contactMessages.length,
    });
    res.status(200).json({
      message: "contact messages fetched successfully",
      contactMessages,
      statusCounts,
      pagination: {
        currentPage: page,
        totalPages,
        totalContactMessages,
        limit,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
      },
    });
  } catch (error) {
    logger.error("[ContactMessage] Failed to fetch contact messages", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Error occurred while fetching contact messages",
      [],
      null,
      error.message
    );
  }
};

/**
 * Fetches a contact message by id.
 *
 * @param {Object} req - The request object containing the contact message
 *     id in the params.
 * @param {Object} res - The response object used to send back the
 *     appropriate HTTP response.
 *
 * @throws {Error} If there is an error fetching the contact message
 */
const contactMessageFetchById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[ContactMessage] Fetching contact message by ID", {
      messageId: id,
    });

    const contactMessage = await ContactMessage.findById(id);
    if (!contactMessage) {
      logger.warn("[ContactMessage] Contact message not found", {
        messageId: id,
      });
      return resFunction(
        res,
        200,
        "contact message with this id doesn't exist"
      );
    }

    logger.info("[ContactMessage] Contact message fetched successfully", {
      messageId: id,
    });
    resFunction(
      res,
      200,
      "Contact Message fetched from id successfully!",
      contactMessage
    );
  } catch (err) {
    logger.error("[ContactMessage] Failed to fetch contact message by ID", {
      messageId: req.params.id,
      error: err.message,
    });
    resFunction(
      res,
      500,
      "Error occurred while fetching contact message from id",
      [],
      null,
      err.message
    );
  }
};

const contactMessageDeleteById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[ContactMessage] Attempting to delete contact message", {
      messageId: id,
    });

    const contactMessage = await ContactMessage.findByIdAndDelete(id);
    if (!contactMessage) {
      logger.warn("[ContactMessage] Contact message not found for deletion", {
        messageId: id,
      });
      return resFunction(
        res,
        200,
        "Contact message with this ID doesn't exist"
      );
    }

    logger.info("[ContactMessage] Contact message deleted successfully", {
      messageId: id,
    });
    console.log("CC", contactMessage);
    resFunction(
      res,
      200,
      "Contact message deleted successfully!",
      contactMessage
    );
  } catch (err) {
    console.log(err);
    logger.error("[ContactMessage] Failed to delete contact message", {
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

const contactMessageDelete = async (req, res) => {
  try {
    const ids = Array.isArray(req.body) ? req.body : [];

    // Validate that ids is not empty
    if (ids.length === 0) {
      return resFunction(res, 400, "No IDs provided for deletion");
    }

    const results = await Promise.all(
      ids.map(async (id) => {
        try {
          const contactMessage = await ContactMessage.findByIdAndDelete(id);
          if (!contactMessage) {
            logger.warn(
              "[ContactMessage] Contact message not found for deletion",
              {
                messageId: id,
              }
            );
            return { id, success: false };
          }
          logger.info("[ContactMessage] Contact message deleted successfully", {
            messageId: id,
          });
          return { id, success: true, contactMessage };
        } catch (error) {
          logger.error("[ContactMessage] Error deleting contact message", {
            messageId: id,
            error: error.message,
          });
          return { id, success: false, error: error.message };
        }
      })
    );

    const successfulDeletions = results.filter((r) => r.success);
    const contactMessageCount = successfulDeletions.length;

    if (contactMessageCount === 0) {
      return resFunction(
        res,
        200,
        "No contact messages found for the provided IDs"
      );
    }

    const responseData = successfulDeletions.map((r) => ({
      id: r.id,
      contactMessage: r.contactMessage,
    }));

    return resFunction(
      res,
      200,
      contactMessageCount === ids.length
        ? "Selected contact messages deleted successfully!"
        : `${contactMessageCount} of ${ids.length} contact messages deleted successfully`,
      responseData
    );
  } catch (error) {
    logger.error("[ContactMessage] Failed to process deletion request", {
      error: error.message,
    });
    return resFunction(
      res,
      500,
      "Failed to delete contact messages",
      [],
      error.message
    );
  }
};

const contactMessageResolved = async (req, res) => {
  try {
    const ids = req.body;
    const results = await Promise.all(
      ids.map(async (id) => {
        console.log("id", id);
        const contactMessage = await ContactMessage.findByIdAndUpdate(
          id,
          { $set: { status: "resolved" } },
          { new: true }
        );
        if (!contactMessage) {
          logger.warn(
            "[ContactMessage] Contact message not found for deletion",
            {
              messageId: id,
            }
          );
          return { id, success: false };
        }
        logger.info("[ContactMessage] Contact messages updated successfully", {
          messageId: id,
        });
        return { id, success: true, contactMessage };
      })
    );

    const contactMessageCount = results.filter((r) => r.success).length;
    if (contactMessageCount === 0) {
      return resFunction(
        res,
        200,
        "Contact message with this ID doesn't exist"
      );
    }
    resFunction(
      res,
      200,
      "Contact message updated successfully!",
      contactMessage
    );
  } catch (error) {
    logger.error("[ContactMessage] Failed to update contact messages", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Failed to update contact messages",
      [],
      null,
      error.message
    );
  }
};
const contactMessageUpdate = async (req, res) => {
  try {
    const id = req.params.id;
    console.log("reee", req.body);
    const update = req.body;
    logger.info("[ContactMessage] Attempting to delete contact message", {
      messageId: id,
    });

    const contactMessage = await ContactMessage.findById(id);
    if (!contactMessage) {
      logger.warn("[ContactMessage] Contact message not found for update", {
        messageId: id,
      });
      return resFunction(
        res,
        200,
        "Contact message with this ID doesn't exist"
      );
    }
    const updatedContactMessage = await ContactMessage.findByIdAndUpdate(
      id,
      {
        $set: update,
      },
      {
        new: true,
        runValidators: true,
      }
    );
    logger.info("[ContactMessage] Contact message updated successfully", {
      messageId: id,
    });
    resFunction(
      res,
      200,
      "Contact message contactMessage successfully!",
      updatedContactMessage
    );
  } catch (err) {
    logger.error("[ContactMessage] Failed to delete contact message", {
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
module.exports = {
  contactMessageCreation,
  contactMessagesFetch,
  contactMessageFetchById,
  contactMessageDeleteById,
  contactMessageDelete,
  contactMessageResolved,
  contactMessageUpdate,
};
