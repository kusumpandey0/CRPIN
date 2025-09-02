const express = require("express");
const dotenv = require("dotenv");
const connectToDb = require("./connection");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");
const cors = require("cors");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
app.use(
  cors({
    origin: "http://localhost:3001",
    credentials: true,
  })
);
const MONGODB_CS = process.env.MONGODB_CS;
connectToDb(MONGODB_CS);

app.use(cors({ origin: 'http://localhost:3001', credentials: true }));

// Serve static files from the 'uploads' folder
app.use("/uploads", express.static("uploads"));
app.use(express.json({ limit: "50mb" }));
//app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());

const logger = require("./utils/logger.js");
if (process.env.NODE_ENV === "development") {
  app.use(
    morgan("combined", {
      stream: {
        write: (message) => {
          logger.info(`[HTTP] ${message.trim()}`);
        },
      },
    })
  );
}

const authRouter = require("./routes/authRoute");
app.use("/api/v1/auth", authRouter);

const eventRouter = require("./routes/eventRoute");
app.use("/api/v1/event", eventRouter);

const eventRegisterRouter = require("./routes/eventRegistrationRoute.js");
app.use("/api/v1/eventRegister", eventRegisterRouter);

const publicationRouter = require("./routes/publicationRoute.js");
app.use("/api/v1/publication", publicationRouter);

const teamMemberRouter = require("./routes/teamMemberRoute");
app.use("/api/v1/teamMember", teamMemberRouter);

const volunteerAppRouter = require("./routes/volunteerApplicationRoute");
app.use("/api/v1/volunteerApp", volunteerAppRouter);

const volunteerOppRouter = require("./routes/volunteerOppRoute");
app.use("/api/v1/volunteerOpp", volunteerOppRouter);

const mediaGalleryRouter = require("./routes/mediaRoute");
app.use("/api/v1/media", mediaGalleryRouter);

const contactMessageRouter = require("./routes/contactMessageRoute");  
app.use("/api/v1/contactMessage", contactMessageRouter);

const researchProjectRouter = require("./routes/researchProjectRoute.js");
app.use("/api/v1/researchProject", researchProjectRouter);

const ProjectRouter = require("./routes/projectRoute.js");
app.use("/api/v1/project", ProjectRouter);

const newsLetterRouter = require("./routes/newsLetterRoute.js");
app.use("/api/v1/newsLetter", newsLetterRouter);

const jobRouter = require("./routes/jobRoute.js");
app.use("/api/v1/job", jobRouter);

const jobApplicationRouter = require("./routes/jobApplicationRoute.js");
app.use("/api/v1/jobApplication", jobApplicationRouter);

const websiteSettingRouter = require("./routes/websiteSettingRoute.js");
app.use("/api/v1/websiteSetting", websiteSettingRouter);

const decodeRouter = require("./routes/decodeRoute.js");
app.use("/api/v1/decode", decodeRouter);

const partnerRouter = require("./routes/partnerRoute.js");
app.use("/api/v1/partner", partnerRouter);

app.use((err, req, res, next) => {
  if (err) {
    res.status(400).json({ message: err.message });
  } else {
    next();
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
