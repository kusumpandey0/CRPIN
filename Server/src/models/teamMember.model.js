const { required } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const teamMemberSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    fullBio: {
     type: String,
     required: true,
    },
    shortBio: {
      type: String,
      required: true,
    },
  
    location: {
      type: String,
      required: true,
    },
    contactNumber: {
      type: String,
    },
    photoUrl: {
      type: String,
    },  
    linkedInUrl: {
      type: String,
    },
    twitterUrl: {
      type: String,
    },
    expertise:[
      {
        type: String,
      }
    ],
 
    email: {
      type: String,
      required: true,
    },
    educations: [
    {
      degree:{
        type:String,
        required: true,
      },
      institution:{
        type:String,
        required: true,
      },
      year:{
        type:String,
        required: true,
      }
    }
    ],
    publications:[
      {
        title:{
          type:String,
          required: true,
        },
        year:{
          type:String,
          required: true,
        },
        journal:{
          type:String,
          required: true,
        }
        
      }
    ],
    projects:[
      {
        name:{
          type:String,
          required: true,
        },
        year:{
          type:String,
          required: true,
        },
        location:{
          type:String,
          required: true,
        }
      }
       ],


    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: true,
      },
    ],
  },
  { timestamps: true }
);

const TeamMember = mongoose.model("TeamMember", teamMemberSchema);
module.exports = TeamMember;
