const mongoose = require("mongoose");

const ScheduleVisit = mongoose.model(
  "ScheduleVisit",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    phoneNumber: { 
        type: String,
        required: false
    },
    email: { 
        type: String,
        required: false
    },
    branch: { 
        type: String,
        required: false
    },
    message: { 
        type: String,
        required: false
    },
    date: { 
        type: String,
        required: false
    },
    enquiry_purpose: { 
        type: String,
        required: false
    },
    source_url: {
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = ScheduleVisit;