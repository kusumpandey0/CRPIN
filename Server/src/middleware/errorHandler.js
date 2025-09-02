const { uploadFieldsConfig } = require("../middleware/multer"); // Import uploadConfigs
const multer = require("multer");
const resFunction = require("../utils/responseHelper");


const multerErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_COUNT") {
     return resFunction(res,400,`Too many files uploaded.Maximum allowed is ${uploadFieldsConfig[err.field]?.maxCount}`,null,null,"Too many files uploaded");
     
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return  resFunction(res,400,`Unexpected field or too many files for "${err.field}". Maximum allowed is ${uploadFieldsConfig[err.field]?.maxCount || "unknown"}.`,null,null,"Unexpected field or too many files");
  
    } else if (err.code === "LIMIT_FILE_SIZE") {
      return resFunction(res,400,"File size exceeds the limit of 6MB.",null,null,"File size exceeds the limit of 6MB.");
  
    } else {
      return resFunction(res,400,err.message,null,null,err.message);
    }
  } else if (err) {
    return resFunction(res,400,err.message,null,null,err.message);
  }
  next();
};
module.exports = multerErrorHandler;
