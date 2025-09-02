const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MediaType = Object.freeze({
  Image: "image",
  Video: "video",
});

const mediaSchema = new Schema(
  {
    mediaType: [
      {
        type: String,
        enum: Object.values(MediaType),
        required: true,
      },
    ],
    URL: [
      {
        type: String,
        required: true,
      },
    ],
    event: { type: String },
    caption: {
      type: String,
    },
  },
  { timestamps: true }
);

const Media = mongoose.model("Media", mediaSchema);
module.exports = Media;
