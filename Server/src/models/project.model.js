const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Status = Object.freeze({
  Active: "Active",
  Completed: "Completed",
  Planning: "Planning",
  OnHold: "On Hold",
});
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    status: {
      type: String,
      enum: Object.values(Status),
      default: Status.Active,
    },
    timeline: {
      type: String,
    },
    address: {
      type: String,
    },
    budget: {
      type: String,
    },
    imageUrl: {
      type: String,
    },
    shortDescription: {
      type: String,
      required: true,
    },
    fullDescription: {
      type: String,
      required: true,
    },
    background: {
      type: String,
    },
    methodology: {
      type: String,
    },
    beneficiaries: {
      type: String,
    },
    impact: {
      type: String,
    },

    projectGoals: [
      {
        type: String,
      },
    ],
    projectObjectives: [
      {
        type: String,
      },
    ],
    successMetrics: [
      {
        type: String,
      },
    ],
    projectTeam: {
      type: {
        members: [
          {
            type: Schema.Types.ObjectId,
            ref: "TeamMember",
          },
        ],
        newMembers: [
          {
            name: {
              type: String,
              required: true,
            },
            designation: {
              type: String,
              required: true,
            },
          },
        ],
      },
      // required: true,
    },
    relatedResources: [
      {
        title: {
          type: String,
        },
        url: {
          type: String,
        },
      },
    ],
    upcomingEvents: [
      {
        title: {
          type: String,
        },
        date: {
          type: Date,
        },
      },
    ],
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);
const Project = mongoose.model("Project", projectSchema);
module.exports = Project;
