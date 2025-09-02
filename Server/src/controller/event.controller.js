const Event = require("../models/event.model");
const { deleteFiles } = require("../utils/fileUtils");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");
const { createCategory } = require("./categories.controller");
const { tagsAdd } = require("./tags.controller");
const fs = require("fs").promises;

const eventCreation = async (req, res) => {

  try {
   const data={
    ...req.body,
    speakers: req.body?.speakers ? JSON.parse(req.body.speakers) : null,
    tags: req.body?.tags ? JSON.parse(req.body.tags) : null,
    categories: req.body?.category ? [req.body?.category] : null
   }

   //it checks whether the date is valid or not
   if(new Date(data.startDate)<Date.now()||new Date(data.startDate)>new Date(data.endDate)){
   return resFunction(res,400,"Start date must be before end date and cannot be in past",null,null,"Start date must be before end date and cannot be in past");
   }

    
   logger.info("[Event] Starting event creation", { title: data.title });
   

    //it adds category to the db and returns its object id 
    const categoryIds = data?.categories?.length
      ? await createCategory(data.categories)
      : [];
      //it adds tags to the db and returns their object ids
      const tagIds = data?.tags[0]?.name ? await tagsAdd(data.tags) : [];

      const imageUrl=req.files[0]?.path?`${req.protocol}://${req.get("host")}/${req.files[0]?.path}`:null


      const eventData = {
      ...data,
      eventDate:{
        start:new Date(data?.startDate),
        end:new Date(data?.endDate)
      },
      sponsors:data?.sponsors?.split(','),
      tags: tagIds,
      categories: categoryIds,
      imageUrl,
    };

  

    const newEvent = new Event(eventData);
    await newEvent.save();
    logger.info("[Event] Event created successfully", {
      eventId: newEvent._id,
    });
    resFunction(res, 201, "Event created successfully", newEvent,null,null);
   
  } catch (err) {
    deleteFiles(req.files);
    console.log(err)
    logger.error("[Event] Event creation failed", { error: err.message });
    resFunction(res, 500, "Event creation failed!", null, null, err.message);
   
  }
};



//fetching events
const eventsFetch = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    logger.info("[Event] Fetching events", { page, limit });

    const totalEvents = await Event.countDocuments();
    const totalPages = Math.ceil(totalEvents / limit);
    const pagination= {
          currentPage: page,
          totalPages,
          totalData:totalEvents,
          limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        }
    const Events = await Event.find()
      .sort({ createdAt: -1 })
      .populate("eventRegistrations")
      .populate([
        { path: "tags", select: "name" },
        { path: "categories", select: "name" },
      ])
      .skip(skip)
      .limit(limit)
      .exec();

    if (!Events || Events.length === 0) {
      logger.warn("[Event] No events found", { page, limit });
      return resFunction(res, 200, "No events found", [], null, null);
    }

    console.log(Events);
  const currentDate = new Date();
  console.log("here",currentDate);
    for (const event of Events) {
      let updatedStatus = event.status;

      if (
        event.status === "published" &&
        event.eventDate.start <= currentDate &&
        event.eventDate.end >= currentDate
      ) {
        updatedStatus = "active";
      } else if (event.eventDate.end < currentDate) {
        updatedStatus = "completed";
      }

      if (updatedStatus !== event.status) {
        event.status = updatedStatus;
        await event.save(); 
      }
    }

    logger.info("[Event] Events fetched successfully", {
      count: Events.length,
    });
    resFunction(res, 200, "Events fetched successfully", Events,pagination,null);
 
  } catch (error) {
    console.log(error);
    logger.error("[Event] Failed to fetch events", { error: error.message });
    res.status(500).json({ message: "Events couldn't be fetched!" });
  }
};

const eventFetchById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[Event] Fetching event by ID", { eventId: id });

    const EventFromId = await Event.findById(id)
      .populate("eventRegistrations")
      .populate([
        { path: "tags", select: "name" },
        { path: "categories", select: "name" },
      ])
      .exec();

    if (!EventFromId) {
      logger.warn("[Event] Event not found", { eventId: id });
      return resFunction(res, 404, "Event with this id doesn't exist",null,null,"Event with this id doesn't exist");

    }

    logger.info("[Event] Event fetched successfully", {
      eventId: EventFromId._id,
    });
    resFunction(res, 200, "event fetched from event id", EventFromId,null,null);

  } catch (error) {
    logger.error("[Event] Failed to fetch event by ID", {
      eventId: req.params.id,
      error: error.message,
    });
    resFunction(res, 500, "Event couldn't be fetched from id!", null, null, error.message);

  }
};


//updating event by id
const eventUpdate = async (req, res) => {
  console.log(req.body);
  try {
    const { id } = req.params;
      //it checks whether the date is valid or not
   if(new Date(req.body?.startDate)<Date.now()||new Date(req.body?.startDate)>new Date(req.body?.endDate)){
   return resFunction(res,400,"Start date must be before end date and cannot be in past",null,null,"Start date must be before end date and cannot be in past");
   }
    const eventData = { ...req.body,
      categories:Array.isArray(req.body.category)?req.body.category:[req.body.category],
      speakers:JSON.parse(req.body.speakers),
      tags:JSON.parse(req.body.tags),
      eventDate: {
        start: new Date(req.body?.startDate),
        end: new Date(req.body?.endDate),
      },
      sponsors: req.body?.sponsors?.split(","),
     };

   console.log("suruma",eventData);

    logger.info("[Event] Starting event update", { eventId: id });

    // Check if event exists first
    const existingEvent = await Event.findById(id);
    if (!existingEvent&&req.files[0]?.path) {
      try{
        await fs.access(req.files[0].path);
        await fs.unlink(req.files[0].path);
      }catch(err){
        throw new Error(err.message);
      }
        
        logger.warn("[Event] Event not found for update", { eventId: id });
        resFunction
     
    }

        //if image is comming from req.files and if there is image already in the volunteerOpp delete it 
    // else if there is imageUrl add it to the volunteerOpp
    let tempImageUrl=null;
    if(req.files[0]?.path){
      try{
        const filePath=(existingEvent?.imageUrl).split(`${req.protocol}://${req.get("host")}/`)[1]
        await fs.access(filePath);
        await fs.unlink(filePath);
        tempImageUrl=`${req.protocol}://${req.get("host")}/${req.files[0]?.path}`
      }catch(err){
        tempImageUrl=`${req.protocol}://${req.get("host")}/${req.files[0]?.path}`
        eventData.imageUrl=tempImageUrl
      }
    }

    eventData.categories =
      eventData.categories?.length &&
      (await createCategory(eventData.categories));

    eventData.tags =eventData?.tags[0]?.name?.trim()? (await tagsAdd(eventData?.tags)):null;
    
console.log("helo",eventData);
    // Update the event
    const updatedEvent = await Event.findByIdAndUpdate(
      id,
      { $set: eventData },
      {
        new: true,
        runValidators: true,
      }
    );

    logger.info("[Event] Event updated successfully", { eventId: id });
    return res.status(200).json({
      message: "Event updated successfully",
      data: updatedEvent,
    });
  } catch (error) {
    deleteFiles(req.files);
    console.log(error)
    logger.error("[Event] Failed to update event", {
      eventId: req.params.id,
      error: error.message,
    });
    return res.status(500).json({
      message: "Server error while updating event",
      error: error.message,
    });
  }
};

module.exports = {
  eventCreation,
  eventsFetch,
  eventFetchById,
  eventUpdate,
};
