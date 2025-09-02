const mongoose = require("mongoose");
const partnerSchema = new mongoose.Schema(
  {
    organizationName: {
      type: String,
      required: true,
    },
    logoURL: {
      type: String,
      required: true,
    },
    websiteURL: {
      type: String,
    },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);
const Partner = mongoose.model("Partner", partnerSchema);
module.exports = { Partner };
