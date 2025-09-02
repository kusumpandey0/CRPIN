const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const JobType = Object.freeze({
  fullTime: "fullTime",
  partTime: "partTime",
  contract: "contract",
  volunteer: "volunteer",
  internship: "internship",
});

const Status = Object.freeze({
  open: "open",
  closed: "closed",
});

const jobSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    benefits: [
      {
        type: String,
      },
    ],

    responsibilities: [
      {
        type: String,
      },
    ],

    requirements: [
      {
        type: String,
      },
    ],

    jobType: {
      type: String,
      enum: Object.values(JobType),
      default: JobType.FullTime,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    salary: {
      type: String,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },
    isUrgent:{
      type:Boolean,
      default:false
    },
    jobApplications: [
      {
        type: Schema.Types.ObjectId,
        ref: "JobApplication",
      }

    ],
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.open,
    },
  },
  { timestamps: true }
);
const Job = mongoose.model("Job", jobSchema);
module.exports = { Job };
