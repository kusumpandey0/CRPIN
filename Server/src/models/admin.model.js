const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const bcrypt = require("bcryptjs");

const adminSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    firstLogin:{
      type:Boolean,
      default:true
    },
    resetToken:{
      type:String,
    },
    resetTokenExpiry:{
      type:Date
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

adminSchema.pre("save",async function (next){
    const salt=await bcrypt.genSalt();
  if(this.isModified("password")){
    this.password=await bcrypt.hash(this.password,salt);
  }
  next();

})

adminSchema.methods.comparePassword=async function(candidatePassword){
  return await bcrypt.compare(candidatePassword,this.password);
}

const Admin = mongoose.model("Admin", adminSchema);
module.exports = Admin;
