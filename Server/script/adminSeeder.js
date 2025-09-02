const { default: mongoose } = require("mongoose");
const connectToDb = require("../src/connection/index");
const Admin = require("../src/models/admin.model");
const dotenv = require("dotenv");
dotenv.config();

const URL = process.env.MONGODB_CS;
connectToDb(URL);

const seedAdmin = async () => {
  try {
    const adminUsername = "admin";
    const adminEmail = "sharma.aatosh1416@gmail.com";
    const adminPassword = "admin123";

    const adminExists = await Admin.findOne({ email: adminEmail });
    if (adminExists) {
      console.log("Admin already exists", adminExists.email);
      return;
    }

    const admin = new Admin({
      username: adminUsername,
      email: adminEmail,
      password: adminPassword,
    });

    await admin.save();
    console.log("Admin created successfully", admin.email);
  } catch (err) {
    console.log("Error creating admin", err.message);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed");
    process.exit(0);
  }
};

seedAdmin();
