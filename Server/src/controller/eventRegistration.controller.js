const Event = require("../models/event.model");
const EventRegistration = require("../models/eventRegistration.model");
const { NewsLetter } = require("../models/newsLetter.model");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");

const createEventRegistration = async (req, res) => {
  console.log(req.body);
  const eventId = req?.params?.id;
  const {
    fullName,
    email,
    phoneNumber,
    organizationName,
    eventDiscoverySource,
    notes,
    isSubscribed,
  } = req.body;

  const data = {
     fullName,
    email,
    phoneNumber,
    organizationName,
    eventDiscoverySource,
    notes,
    isSubscribed,
  };


  try {
    logger.info("[EventRegistration] Starting event registration creation", {
      eventId,
      email,
    });

    const event = await Event.findById(eventId);
    console.log("details",event)
    if (!event) {
      logger.warn("[EventRegistration] Event not found", { eventId });
     return resFunction(res, 404, "Event not found", null, null, "Event not found");
    }

    // Add email to newsletter if isSubscribed is true
    if (isSubscribed) {
      const existingNewsletter = await NewsLetter.findOne({ email });
      if (!existingNewsletter) {
        const newNewsletter = new NewsLetter({ email });
        await newNewsletter.save();
        logger.info("[EventRegistration] Added email to newsletter", { email });
      } else {
        logger.info("[EventRegistration] Email already in newsletter", {
          email,
        });
      }
    }

    data.event=event;
    const eventRegister = new EventRegistration(data);
    const newRegistration = await eventRegister.save();
    await Event.findByIdAndUpdate(eventId, {
      $push: { eventRegistrations: newRegistration._id },
    });

    logger.info("[EventRegistration] Event registration created successfully", {
      eventRegistrationId: newRegistration._id,
    });
    resFunction(res, 201, "Registration in event successfull", newRegistration, null, "Registration in event successfull");

  } catch (err) {
    console.log(err);
    logger.error("[EventRegistration] Failed to create event registration", {
      eventId,
      email,
      error: err.message,
    });
    resFunction(res, 500, "Error creating event registration", null, null, err.message);

  }
};


//fetch event registration
const fetchEventRegistration = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  try {
    logger.info("[EventRegistration] Fetching event registrations", {
      page,
      limit,
    });

    const totalEventRegistrations = await EventRegistration.countDocuments();
    const totalPages = Math.ceil(totalEventRegistrations / limit);
   const  pagination= {
          currentPage: page,
          totalPages,
          totalEventRegistrations,
          limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        }
    const fetchedEventRegistration = await EventRegistration.find()
      .skip(skip)
      .limit(limit).populate('event');

    if (!fetchedEventRegistration || fetchedEventRegistration.length === 0) {
      logger.warn("[EventRegistration] No event registrations found", {
        page,
        limit,
      });
      return resFunction(res, 200, "No event registrations found",null,null,"No event registrations found");
    }

    logger.info(
      "[EventRegistration] Event registrations fetched successfully",
      { count: fetchedEventRegistration.length }
    );
    resFunction(res, 200, "Event registrations fetched successfully",fetchedEventRegistration,pagination,null);
  
  } catch (err) {
    logger.error("[EventRegistration] Failed to fetch event registrations", {
      error: err.message,
    });
    resFunction(res, 500, "Error fetching event registrations",null,null,err.message);
  
  }
};


//fetch Event Registration by id
const fetchEventRegistrationById = async (req, res) => {
  const { id: eventRegistrationId } = req.params;

  try {
    logger.info("[EventRegistration] Fetching event registration by ID", {
      eventRegistrationId,
    });

    const eventRegistration = await EventRegistration.findById(
      eventRegistrationId
    );
    if (!eventRegistration) {
      logger.warn("[EventRegistration] Event registration not found", {
        eventRegistrationId,
      });
      return resFunction(res, 404, "Event registration not found",null,null,"Event registration not found");
    }

    logger.info("[EventRegistration] Event registration fetched successfully", {
      eventRegistrationId,
    });
    resFunction(res, 200, "Event registration fetched successfully",eventRegistration,null,null);
    
  } catch (err) {
    logger.error(
      "[EventRegistration] Failed to fetch event registration by ID",
      { eventRegistrationId, error: err.message }
    );
    resFunction(res, 500, "Error fetching event registration",null,null,err.message);

  }
};

//for updating status of the eventregistration

const updateEventRegistrationStatus = async (req, res) => {
  const { id: eventRegistrationId } = req.params;
  const { status } = req.body;
console.log(status);
  try {
    logger.info("[EventRegistration] Updating event registration status", {
      eventRegistrationId,
      status,
    });

    const eventRegistration = await EventRegistration.findByIdAndUpdate(
      eventRegistrationId,
      { status },
    );
    if (!eventRegistration) {
      logger.warn("[EventRegistration] Event registration not found", {
        eventRegistrationId,
      });
      return resFunction(res, 404, "Event registration not found",null,null,"Event registration not found");
    }

    await eventRegistration.save();
    logger.info("[EventRegistration] Event registration status updated successfully", {
      eventRegistrationId,
    });
    resFunction(res, 200, "Event registration status updated successfully",eventRegistration,null,null);
  } catch (err) {
    console.log(err);
    logger.error(
      "[EventRegistration] Failed to update event registration status",
      { eventRegistrationId, error: err.message }
    );
    resFunction(res, 500, "Error updating event registration status",null,null,err.message);
  }
};

//for deleting event registration

const deleteEventRegistration = async (req, res) => {
  const { id: eventRegistrationId } = req.params;
  try {
    logger.info("[EventRegistration] Deleting event registration", {
      eventRegistrationId,
    });

    const eventRegistration = await EventRegistration.findByIdAndDelete(
      eventRegistrationId
    );
    if (!eventRegistration) {
      logger.warn("[EventRegistration] Event registration not found", {
        eventRegistrationId,
      });
      return resFunction(res, 404, "Event registration not found",null,null,"Event registration not found");
    }

    logger.info("[EventRegistration] Event registration deleted successfully", {
      eventRegistrationId,
    });
    resFunction(res, 200, "Event registration deleted successfully",eventRegistration,null,null);
  } catch (err) {
    logger.error(
      "[EventRegistration] Failed to delete event registration",
      { eventRegistrationId, error: err.message }
    );
    resFunction(res, 500, "Error deleting event registration",null,null,err.message);
  }
};

module.exports = {
  createEventRegistration,
  fetchEventRegistration,
  fetchEventRegistrationById,
  updateEventRegistrationStatus,
  deleteEventRegistration
};
