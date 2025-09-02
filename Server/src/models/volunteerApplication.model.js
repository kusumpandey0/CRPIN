const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ApplicationStatus = Object.freeze({
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
  Reviewing: "reviewing",
});

const volunteerApplicationSchema = new Schema(
  {
    volunteerOppId:{
      type: Schema.Types.ObjectId,
      ref: "VolunteerOpp",
      required: true
    },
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
    linkedInURL: {
      type: String,
    },

    resumeURL: {
      type: String,
      required: true,
    },
    experience: {
      type: String,
      required: true,
    },
    motivation:{
      type: String,
      required: true
    },
    availability: {
      type: String,
      required: true,
    },
    heardAboutUs: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.Pending,
    },
  },
  { timestamps: true }
);
const VolunteerApplication = mongoose.model(
  "VolunteerApplication",
  volunteerApplicationSchema
);

module.exports = VolunteerApplication;
