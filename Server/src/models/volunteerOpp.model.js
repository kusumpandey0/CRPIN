const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const volunteerOppStatus = Object.freeze({
  open: "open",
  closed: "closed",
  draft: "draft",
});

const volunteerOppSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: true,
      },
    ],
    timeCommitment: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },

    isUrgent: {
      type: Boolean,
      default: false,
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
    volunteerApplication: [
      {
        type: Schema.Types.ObjectId,
        ref: "VolunteerApplication",
      },
    ],

    status: {
      type: String,
      enum: Object.values(volunteerOppStatus),
      default: volunteerOppStatus.open,
    },
    imageUrl: {
      type: String,
    },
  },
  { timestamps: true }
);

const VolunteerOpp = mongoose.model("VolunteerOpp", volunteerOppSchema);
module.exports = { VolunteerOpp };
