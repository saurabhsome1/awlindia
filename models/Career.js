const mongoose = require("mongoose");

const Career = mongoose.model(
  "Career",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    email: {
        type: String,
        default: null,
        required: false
    },
    phone: {
        type: String,
        default: null,
        required: false
    },
    address: {
        type: String,
        default: null,
        required: false
    },
    message: {
        type: String,
        default: null,
        required: false
    },
    resume: {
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

module.exports = Career;
