const mongoose = require("mongoose");
const logger=require("../utils/logger");


//function for connecting to db
async function connectToDb(URL) {
  try {
    await mongoose.connect(URL, {
      dbName: "CRPIN", //database name
    });
    logger.info("db connected");//logs when db get connected
  } catch (err) {
    logger.error("db connection failed!" + err.message);//logs when db connection failed
    process.exit(1); //exit the process
  } 
}
module.exports = connectToDb;
