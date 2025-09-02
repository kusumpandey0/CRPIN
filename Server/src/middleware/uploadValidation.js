const { deleteFiles } = require('../utils/fileUtils');
const {uploadFieldsConfig} = require('../middleware/multer');

const validateUploads = (req, res, next) => {
  const uploadedFields = req.files || {};
console.log(uploadedFields);

  for (const fieldName in uploadedFields) {
    console.log("mero",fieldName);
    
    const fieldConfig = uploadFieldsConfig[fieldName].fieldname;
    console.log("tero",fieldConfig);
    
    if (!fieldConfig) {
      // This should already be caught by Multer, but added for safety
      return res.status(400).json({
        error: `Unknown field: ${fieldName}`, 
      });
    }

    const files = uploadedFields[fieldName];
    const videoCount = files.filter((file) =>
      file.mimetype.startsWith('video/')
    ).length;

    if (videoCount > fieldConfig.maxVideos) {
      // Clean up all uploaded files if validation fails
      const allFiles = Object.values(uploadedFields).flat();
      deleteFiles(allFiles);
      return res.status(400).json({
        error: `${fieldName} can contain at most ${fieldConfig.maxVideos} video(s).`,
      });
    }
  }

  next();
};

module.exports = validateUploads;