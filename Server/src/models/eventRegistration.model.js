const { mongoose } = require("mongoose");
const ApplicationStatus = Object.freeze({
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
});
const eventRegistrationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
    },
    organizationName: {
      type: String,
    },
    eventDiscoverySource: {
      type: String,
    },
    notes: {
      type: String,
    },
    isSubscribed: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.Pending,
    },
    event:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"Event",
    }
  },
  { timestamps: true }
);

const EventRegistration = mongoose.model(
  "EventRegistration",
  eventRegistrationSchema
);
module.exports = EventRegistration;
