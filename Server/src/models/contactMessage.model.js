const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MessageStatus = Object.freeze({
  New: "new",
  Pending: "pending",
  Replied: "replied",
  Resolved: "resolved",
});

const contactMessageSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(MessageStatus),
      default: MessageStatus.New,
    },
  },
  { timestamps: true }
);

const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);
module.exports = ContactMessage;
