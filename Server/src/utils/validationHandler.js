const { deleteFiles } = require("./fileUtils");
const resFunction = require("./responseHelper");

const handleValidation = (schema, source = "body") => {
  return (req, res, next) => {
    const data = source === "body" ? req.body : req[source];
    if (data.socials && typeof data.socials === "string") {
      try {
        data.socials = JSON.parse(data.socials);
      } catch (error) {
        req.files && deleteFiles(req.files);
        return res.status(400).json({
          errors: "Invalid socials format: must be a valid JSON array",
        });
      }
    }
    const { error } = schema.validate(data, {
      abortEarly: true,
      allowUnknown: true,
    });
    if (error) {
      if (req.files?.jobResume && req.files?.jobCoverLetter) {
        deleteFiles(req.files.jobResume);
        deleteFiles(req.files.jobCoverLetter);
      } else if (req.files?.volunteerResume) {
        deleteFiles(req.files?.volunteerResume);
      } else {
        deleteFiles(req.files);
      }
      return resFunction(
        res,
        400,
        error?.details[0]?.message,
        null,
        error?.details[0]?.message
      );
    }
    next();
  };
};

module.exports = { handleValidation };
