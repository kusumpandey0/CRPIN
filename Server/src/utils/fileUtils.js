const fs = require("fs").promises;

const ensureDir = async (dir) => {
  try{
      await fs.access(dir);
  }catch(err){
    if(err.code==="ENOENT"){
      await fs.mkdir(dir,{recursive:true});

    }

  }
};
const deleteFiles = async (files) => {
  console.log(files);
  if (!Array.isArray(files) || !files.length) {
    console.log("No files to delete or invalid input");
    return;
  }

  try {
    await Promise.all(
      files.map(async (file) => {
        if (file?.path) {
          console.log(`Deleting ${file.path}`);
          await fs.unlink(file.path);
          console.log(`Deleted ${file.path}`);
        }
      })
    );
  } catch (err) {
    throw new Error(`Failed to delete files: ${err.message}`);
  }
};
module.exports = { ensureDir, deleteFiles };
