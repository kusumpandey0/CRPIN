const { required } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ApplicationStatus = Object.freeze({
    New: "new",
    Reviewed: "reviewed",
    Interviewing: "interviewing",
    Hired: "hired",
    Rejected: "rejected",
});

const jobApplicationSchema = new Schema(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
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
      required:true,
    },
    linkedInURL: {
      type: String,
    },

    resumeURL: {
      type: String,
      required: true,
    },
    coverLetterURL: {
      type: String,
      required: true,
    },
    experience: {
      type: String,
      required: true,
    },
    hearedAboutUs: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.New,
    },
  },
  { timestamps: true }
);

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);
module.exports = JobApplication;
