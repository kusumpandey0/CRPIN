const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const researchProjectSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    embeddedImages: [
      {
        url: {
          type: String,
        },
        caption: String,
        alt: {
          type: String,
        },
      },
    ],
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tag", // Reference to Tag model
      },
    ],
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
    authors: [
      {
        type: {
          teamMembers: [
            {
              type: Schema.Types.ObjectId,
              ref: "TeamMember",
            },
          ],
          newMembers: [
            {
              name: { type: String },
            },
          ],
        },
        required: true,
      },
    ],
    fileUrl: {
      type: String,
    },
    published: {
      type: String,
      default: "draft",
      enum: ["draft", "pending", "published"],
    },
  },
  { timestamps: true }
);

const ResearchProject = mongoose.model(
  "ResearchProject",
  researchProjectSchema
);
module.exports = ResearchProject;
