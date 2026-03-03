const mongoose = require("mongoose");

const Staff = mongoose.model(
  "Staff",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    staff_type: { 
        type: String,
        default: null,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Staff;
