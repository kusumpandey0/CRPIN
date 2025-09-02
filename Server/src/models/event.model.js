const { required } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const status = Object.freeze({
  Published: "published",
  Pending:"pending",
  Completed:"completed",
  Active:"active",
  Cancelled:"cancelled",
});




const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    longDescription: {
      type: String,
      required: true,
    },
    eventDate: {
      start: {
        type: Date,
        required: true,
      },
      end: {
        type: Date,
        required: true,
      },
    },
    eventLocation: {
      type: String,
      required: true,
    },
    status:{
      type:String,
      enum:Object.values(status),
      default:status.pending
    },

    eventRegistrations: [
      {
        type: Schema.Types.ObjectId,
        ref: "EventRegistration",
      },
    ],
    capacity: {
      type: String,
      require: true,
    },
    duration: {
      type: String,
      required: true,
    },
    price: {
      type: String,
      required: true,
    },
    contact: {
      type: String,
    },
    sponsors: [
      {
        type: String,
      },
    ],
    speakers:  [
          {
            name: {
              type: String,
              required: true,
            },
            role: {
              type: String,
              required: true,
            },
            organization: {
              type: String,
            },
            bio: {
              type: String,
            },
          },
        ],
      
    
    organizer: {
      type: String,
    },
    website: {
      type: String,
    },
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    imageUrl: {
      type: String,
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);
module.exports = Event;
