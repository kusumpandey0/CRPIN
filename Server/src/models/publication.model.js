const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Types = Object.freeze({
  ResearchPaper: "research paper",
  PolicyBrief: "policy brief",
  WhitePaper: "white paper",
  Report: "report",
  CaseStudy: "case study",
});

const publicationSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    types: {
      type: String,
      enum: Object.values(Types),
      default: Types.ResearchPaper,
      required: true,
    },
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category", // Reference to Tag model
      },
    ],
    authors: [
      {
        type: String,
        required: true,
      },
    ],
 
    abstract: {
      type: String,
      required: true,
    },
    introduction: {
      type: String,
    },
    methodology: {
      type: String,
    },
    findings: {
      type: String,
    },
    discussion: {
      type: String,
    },
    conclusion: {
      type: String,
    },
    pdfUrl: {
      type: String,
    },
    doi: {
      type: String,
    },
    journal: {
      type: String,
    },
    volume: {
      type: String,
    },
    issue: {
      type: String,
    },
    pages: {
      type: String,
    },
    publisher: {
      type: String,
    },
    keywords: [
      {
        type: String,
      },
    ],
    references: [
      {
        name:{
          type: String,
        }
      },
    ],
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: "Tag", // Reference to Tag model
      },
    ],
  },
  { timestamps: true }
);

const Publication = mongoose.model("Publication", publicationSchema);
module.exports = Publication;
