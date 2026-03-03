const mongoose = require("mongoose");

const PressReleaseContact = mongoose.model(
  "PressReleaseContact",
  new mongoose.Schema({
    first_name: {
        type: String,
        required: true
    },
    last_name: {
        type: String,
        required: false
    },
    phoneNumber: { 
        type: String,
        default: null,
        required: false
    },
    email: { 
        type: String,
        default: null,
        required: false
    },
    industries: { 
        type: String,
        default: null,
        required: false
    },
    solutions: { 
        type: String,
        default: null,
        required: false
    },
    message: { 
        type: String,
        default: null,
        required: false
    },
    source_url: {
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

module.exports = PressReleaseContact;
