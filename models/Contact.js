const mongoose = require("mongoose");

const Contact = mongoose.model(
  "Contact",
  new mongoose.Schema({
    first_name: {
        type: String,
        required: false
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
    company: { 
        type: String,
        default: null,
        required: false
    },
    service: { 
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

module.exports = Contact;
