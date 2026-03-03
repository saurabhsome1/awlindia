const mongoose = require("mongoose");

const Role = mongoose.model(
  "Role",
  new mongoose.Schema({
    name: String,
    permission_id: String,
    grade:{
      type:String,
      default: null,
      required:false
    },
    role_type:{
      type:String,
      default: null,
      required:false
    },
    role_functional_area:{
      type:String,
      default: null,
      required:false
    },
    status:{
      type:String,
      default: 1         // 1 for ON  0 for OFF
    },
    // user_id: mongoose.Schema.ObjectId,
    // permission_id: mongoose.Schema.ObjectId
  },
  {timestamps:true})
);

module.exports = Role;
