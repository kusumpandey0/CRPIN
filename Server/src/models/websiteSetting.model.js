const { mongoose } = require("mongoose");

const websiteSettingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  contactNumber: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  socialMedia: {
    type: [
      {
        name: {
          type: String,
        },
        link: {
          type: String,
        },
      },
    ],
    required: true,
  },
  privacyPolicy: {
    type: String,
  },
  termsAndConditions: {
    type: String,
  },
});
const WebsiteSetting = new mongoose.model(
  "WebsiteSetting",
  websiteSettingSchema
);
module.exports = { WebsiteSetting };
